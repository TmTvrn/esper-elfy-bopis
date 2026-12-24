// Beside and on the front of the table: bucket, landing net, brass rings and the towel.
import {T, V, turned, tube, ring, TAU, PI} from '../../../../style/pbr/kit.mjs'
import {put, sheet} from './shapes.mjs'

export function bucket(s, x, z) {
  const at = [x, 0.004, z],
    o = {at}
  put(s, 'tin', turned([[0, 0], [0.118, 0], [0.128, 0.012], [0.124, 0.024], [0.154, 0.286], [0.165, 0.29], [0.167, 0.302], [0.16, 0.31], [0.149, 0.305], [0.144, 0.29], [0.117, 0.04], [0, 0.04]], 20), o)
  const R = y => 0.124 + ((y - 0.024) / 0.262) * 0.03
  for (const y of [0.065, 0.205]) put(s, 'tin', turned([[R(y) - 0.002, y - 0.012], [R(y) + 0.008, y - 0.007], [R(y + 0.01) + 0.008, y + 0.007], [R(y) - 0.002, y + 0.014]], 20), o)
  put(s, 'water', new T.CircleGeometry(0.142, 20).rotateX(-PI / 2), {at: [x, 0.262, z]})
  // the wave mark, wrapped round the front
  const wrap = (a, y, out = 0.004) => [(R(y) + out) * Math.sin(a), y, (R(y) + out) * Math.cos(a)]
  for (const [line, w] of [[[[-0.68, 0.125], [-0.33, 0.19], [0, 0.145], [0.32, 0.18], [0.52, 0.212], [0.68, 0.18], [0.52, 0.158]], 0.018], [[[-0.5, 0.096], [-0.1, 0.126], [0.25, 0.103], [0.62, 0.13]], 0.01]])
    put(s, 'blue', tube(line.map(([a, y]) => wrap(a, y)), t => w * (0.35 + 0.65 * Math.sin(PI * (0.08 + 0.84 * t))), {n: 6}), o)
  // ears, and the handle let down to the front
  for (const e of [-1, 1]) {
    put(s, 'brass', turned([[0.022, 0], [0.022, 0.008], [0.012, 0.014], [0, 0.015]], 8), {at: [x + e * 0.151, 0.262, z], turn: [0, 0, -e * PI / 2]})
  }
  put(s, 'brass', tube([[-0.165, 0.262, 0], [-0.182, 0.17, 0.07], [-0.122, 0.095, 0.132], [0, 0.07, 0.16], [0.122, 0.095, 0.132], [0.182, 0.17, 0.07], [0.165, 0.262, 0]], 0.0065, {n: 6}), o)
  put(s, 'bamboo', tube([[-0.04, 0.071, 0.16], [0.04, 0.071, 0.16]], 0.016, {n: 8, straight: true}), o)
}

export function net(s) {
  const grip = V(-0.815, 0.868, -3.19),
    C = V(-0.455, 0.172, -3.055),
    [rx, ry] = [0.138, 0.158],
    lean = 0.48,
    // a point of the hoop plane: u across, v along the hoop, d back
    at = (u, v, d = 0) => [C.x + u * Math.cos(lean) - v * Math.sin(lean), C.y + u * Math.sin(lean) + v * Math.cos(lean), C.z - d],
    top = V(at(0, ry))
  put(s, 'bamboo', tube([grip.toArray(), top.toArray()], 0.017, {n: 9, straight: true}))
  put(s, 'brass', tube([grip.clone().lerp(top, 0.91).toArray(), grip.clone().lerp(top, 1.02).toArray()], 0.022, {n: 9, straight: true}))
  put(s, 'bamboo', tube(Array.from({length: 24}, (_, i) => at(rx * Math.cos((i / 24) * TAU), ry * Math.sin((i / 24) * TAU))), 0.011, {n: 8, closed: true, steps: 48}))
  // the bag hangs by its weight: cords on the slant, diamonds of 35 mm, resting on the floor where it reaches it
  const point = (u, v) => {
    const sag = 0.17 * Math.max(0, 1 - (u / rx) ** 2 - (v / ry) ** 2) ** 0.6,
      [x, y, z] = at(u, v, sag * 0.75)
    return [x, Math.max(0.006, y - sag * 0.55), z]
  }
  for (const e of [-1, 1])
    for (let c = -0.196; c < 0.2; c += 0.049) {
      // the line v = e * u + c, cut to the hoop
      const a = 1 / rx ** 2 + 1 / ry ** 2,
        b = (2 * e * c) / ry ** 2,
        d = b * b - 4 * a * ((c / ry) ** 2 - 1)
      if (d <= 0) continue
      const [from, to] = [(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)]
      const pts = Array.from({length: 13}, (_, j) => {
        const u = from + ((to - from) * j) / 12
        return point(u, e * u + c)
      })
      put(s, 'linen', tube(pts, 0.0021, {n: 4, straight: true}))
    }
}

/** A brass ring hanging from a boss that is screwed to a corner post. */
export function handle(s, x, y, z) {
  put(s, 'brass', turned([[0.045, 0], [0.043, 0.008], [0.026, 0.012], [0.022, 0.03], [0.012, 0.038], [0, 0.04]], 10), {at: [x, y + 0.085, z], turn: [PI / 2, 0, 0]})
  put(s, 'brass', ring(0.018, 0.009, {n: 14, m: 8}), {at: [x, y + 0.085, z + 0.034], turn: [0, PI / 2, 0]})
  put(s, 'brass', ring(0.074, 0.0125, {n: 28, m: 8}), {at: [x, y, z + 0.034]})
}

export function towel(s, x, z) {
  const top = 0.578
  // one hanging tail: from the ring down to `end`, five folds opening downward
  const tail = (x0, w0, w1, end, z0, phase) => (u, v, off = 0) => {
    const y = top - (top - end) * v,
      open = Math.min(1, v * 2.2) ** 0.7,
      w = w0 + (w1 - w0) * open,
      over = Math.max(0, 1 - v / 0.12)
    return [
      x + x0 * open + (u - 0.5) * w,
      y + 0.008 * Math.sin(u * PI * 3 + phase) * v - over * over * 0.012 * Math.abs(u - 0.5) * 2,
      z + z0 + (0.012 + 0.008 * (1 - open)) * Math.sin(u * TAU * 2.25 + phase) * (0.5 + 0.5 * v) - over * over * 0.04 + off,
    ]
  }
  for (const [f, edge] of [[tail(-0.082, 0.085, 0.135, 0.19, -0.016, 0.6), 0], [tail(0.045, 0.1, 0.19, 0.12, 0.014, 2.4), 1]]) {
    put(s, 'linen', sheet((u, v) => f(1 - u, v), 14, 16))
    for (const g of [t => [0, t], t => [1, t], t => [t, 1]]) put(s, 'linen', tube(Array.from({length: 15}, (_, i) => f(...g(i / 14), 0)), 0.0075, {n: 6, straight: true}))
    // wave border
    for (const [v0, amp, r] of [[0.76, 0.036, 0.012], [0.9, 0.006, 0.006]])
      put(s, 'blue', tube(Array.from({length: 25}, (_, i) => f(0.03 + (0.94 * i) / 24, v0 + amp * Math.sin((i / 24) * TAU * 2 + edge * 2), 0.006)), r, {n: 5, straight: true}))
  }
  // the fold that goes over the ring
  put(s, 'linen', tube([[x - 0.052, 0.565, z], [x - 0.02, 0.585, z - 0.006], [x + 0.02, 0.585, z - 0.004], [x + 0.052, 0.562, z]], t => 0.019 + 0.005 * Math.sin(t * PI), {n: 8}))
}
