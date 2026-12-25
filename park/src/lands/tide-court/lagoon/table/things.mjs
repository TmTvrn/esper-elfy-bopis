// Beside and on the front of the table: bucket, landing net, brass rings and the towel.
import {T, V, block, turned, tube, ball, ring, warp, TAU, PI} from '../../../../style/pbr/kit.mjs'
import {put, sheet} from './shapes.mjs'

export function bucket(s, x, z) {
  const at = [x, 0.004, z],
    o = {at}
  // hammered pale metal body with stepped base chime and thick rolled rim
  const body = warp(
    turned([[0, 0], [0.118, 0], [0.128, 0.012], [0.124, 0.024], [0.132, 0.09], [0.14, 0.16], [0.148, 0.23], [0.154, 0.286], [0.166, 0.292], [0.168, 0.304], [0.16, 0.312], [0.149, 0.306], [0.144, 0.29], [0.117, 0.04], [0, 0.04]], 18),
    (px, py, pz) => {
      if (py < 0.035 || py > 0.278) return [px, py, pz]
      const a = Math.atan2(px, pz),
        dent = 1 + 0.016 * Math.sin(a * 7 + py * 28) * Math.cos(a * 4 - py * 19)
      return [px * dent, py, pz * dent]
    },
  )
  put(s, 'tin', body, o)
  const R = y => 0.124 + ((y - 0.024) / 0.262) * 0.03
  // two subtle reinforcing beads
  for (const y of [0.068, 0.215]) put(s, 'tin', turned([[R(y) - 0.002, y - 0.009], [R(y) + 0.006, y - 0.004], [R(y + 0.008) + 0.006, y + 0.005], [R(y) - 0.002, y + 0.01]], 18), o)
  put(s, 'water', new T.CircleGeometry(0.142, 18).rotateX(-PI / 2), {at: [x, 0.262, z]})
  // clear band of three even waves around the front (0.02 thick, 0.05 high) + thin line below it
  const wrap = (a, y, out = 0.005) => [(R(y) + out) * Math.sin(a), y, (R(y) + out) * Math.cos(a)]
  const wavePts = Array.from({length: 31}, (_, i) => {
    const t = i / 30,
      a = -1.12 + 2.24 * t,
      y = 0.155 + 0.025 * Math.sin(t * 3 * TAU)
    return wrap(a, y, 0.006)
  })
  put(s, 'blue', tube(wavePts, 0.01, {n: 6, straight: true}), o)
  const underPts = Array.from({length: 19}, (_, i) => wrap(-1.1 + (2.2 * i) / 18, 0.106, 0.005))
  put(s, 'blue', tube(underPts, 0.0045, {n: 5, straight: true}), o)
  // two riveted brass lug ears + eyelets
  for (const e of [-1, 1]) {
    const ex = x + e * 0.152
    put(s, 'brass', block(0.014, 0.036, 0.042, 0.004), {at: [ex, 0.266, z]})
    for (const dz of [-0.013, 0.013]) put(s, 'brass', ball(0.0045, 0), {at: [ex + e * 0.007, 0.266, z + dz]})
    put(s, 'brass', ring(0.013, 0.004, {n: 10, m: 4}), {at: [ex + e * 0.012, 0.266, z], turn: [0, PI / 2, 0]})
  }
  // wire bail handle resting down across the front + turned wooden grip
  put(s, 'brass', tube([[-0.165, 0.266, 0], [-0.182, 0.17, 0.07], [-0.122, 0.095, 0.132], [0, 0.071, 0.16], [0.122, 0.095, 0.132], [0.182, 0.17, 0.07], [0.165, 0.266, 0]], 0.0055, {n: 6}), o)
  put(s, 'bamboo', turned([[0, -0.046], [0.013, -0.046], [0.017, -0.038], [0.014, -0.02], [0.0155, 0], [0.014, 0.02], [0.017, 0.038], [0.013, 0.046], [0, 0.046]], 10), {at: [x, 0.075, z + 0.16], turn: [0, 0, PI / 2]})
}

export function net(s) {
  const grip = V(-0.815, 0.868, -3.19),
    C = V(-0.455, 0.172, -3.055),
    R = 0.148, // round hoop
    lean = 0.48,
    // a point of the hoop plane: u across, v along the hoop, d back
    at = (u, v, d = 0) => [C.x + u * Math.cos(lean) - v * Math.sin(lean), C.y + u * Math.sin(lean) + v * Math.cos(lean), C.z - d],
    top = V(at(0, R)),
    dir = top.clone().sub(grip).normalize(),
    qHandle = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir),
    handleM = p => new T.Matrix4().makeRotationFromQuaternion(qHandle).setPosition(p)
  // bamboo pole handle with three raised node rings and rounded top cap
  put(s, 'bamboo', tube([grip.toArray(), top.toArray()], t => 0.0165 + 0.002 * (1 - t), {n: 8, straight: true}))
  put(s, 'bamboo', ball(0.018, 1), {at: grip.toArray()})
  for (const t of [0.24, 0.54, 0.79]) put(s, 'bamboo', ring(0.0185, 0.0035, {n: 8, m: 3}), {matrix: handleM(grip.clone().lerp(top, t)), turn: [PI / 2, 0, 0]})
  // cord wound tightly around the neck joint
  for (let i = 0; i < 6; i++) {
    const t = 0.89 + i * 0.018
    put(s, 'linen', ring(0.0205, 0.0044, {n: 8, m: 3}), {matrix: handleM(grip.clone().lerp(top, t)), turn: [PI / 2, 0, 0]})
  }
  // round bent-bamboo hoop + cord lashing ties around it
  const hoopPts = Array.from({length: 18}, (_, i) => at(R * Math.cos((i / 18) * TAU), R * Math.sin((i / 18) * TAU)))
  put(s, 'bamboo', tube(hoopPts, 0.011, {n: 6, closed: true, steps: 24}))
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU
    put(s, 'linen', ball(0.014, 0), {at: at(R * Math.cos(a), R * Math.sin(a))})
  }
  // real soft knotted-cord net bag hanging ~15 cm deep behind & below the hoop and folding onto the floor
  const bagPt = (a, v) => {
    const rad = R * (1 - 0.56 * v ** 1.35),
      u = rad * Math.cos(a),
      w = rad * Math.sin(a),
      depth = 0.165 * Math.sin(v * PI * 0.58),
      [px, py, pz] = at(u, w, depth * 0.82),
      // gravity pulls the bag down; bottom folds gently onto the floor
      dropY = py - 0.115 * v ** 1.25,
      fold = dropY < 0.014 ? (0.014 - dropY) * 0.45 : 0
    return [px + fold * 0.35 * Math.cos(a), Math.max(0.008, dropY) + 0.007 * Math.sin(a * 3) * v * (fold > 0 ? 1 : 0.2), pz - fold * 0.6]
  }
  // diamond lattice: 8 clockwise + 8 counter-clockwise knotted cords from hoop rim to gathered pouch bottom
  const N = 8
  for (const dirSign of [-1, 1])
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * TAU,
        pts = Array.from({length: 7}, (_, j) => {
          const v = j / 6
          return bagPt(a0 + dirSign * v * 1.45, v)
        })
      put(s, 'linen', tube(pts, 0.0038, {n: 4, straight: true}))
    }
  // two soft horizontal gather rings near the sagging pouch bottom
  for (const v of [0.55, 0.92]) {
    const ringPts = Array.from({length: 12}, (_, i) => bagPt((i / 12) * TAU, v))
    put(s, 'linen', tube(ringPts, 0.0038, {n: 4, closed: true, straight: true}))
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
