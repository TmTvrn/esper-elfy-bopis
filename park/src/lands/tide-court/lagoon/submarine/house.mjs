// The red house: an enamel ball of riveted plates (16 around, 8 rows) on a brass base ring, a hatch collar on top.
// Front: a barred oval window and an arched door of brass stones with a handle each side, a rounded sill, three worn steps.
// Sides: two round portholes each, the left ones on collars. Back: a pipe with a flange at both ends, two clamps and a valve wheel,
// and a riveted patch. Inside: boards, a warm little bulb, a Plip, a rolled note, two green toes of the one who fills the house.
import {T, block, hull, turned, tube, ring, ball, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {plip} from '../plip.mjs'
import {BRASS, RED, RED2, SKIN, DEEP, PANE, CREAM, CRIMSON, WHITE, LAMP, STEP, frame, put, rivet, AXIS, blob} from './lib.mjs'

const INSIDE = ['wood', {a: '#ffc46a', b: '#c06a24', c: '#ffe0a0', along: 'y', wear: 0.3}]
const C = [-2.64, 0.92, -3.38],
  R = 0.5
const DOOR = frame([-2.55, 0.8, -2.94], 10)
const INV = DOOR.clone().invert()
// what is cut out of the ball for the door, counterclockwise in the door's frame
const HOLE = [[-0.15, -0.175], [0.15, -0.175], [0.15, 0.01], ...Array.from({length: 7}, (_, i) => [0.15 * Math.cos(((i + 1) * PI) / 8), 0.01 + 0.15 * Math.sin(((i + 1) * PI) / 8)]), [-0.15, 0.01]]

/** A flat triangle minus the door hole: returns the triangles that stay. */
function cut(tri) {
  const loc = tri.map(p => new T.Vector3(...p).applyMatrix4(INV))
  if (loc.every(p => p.z < -0.3)) return [tri]
  let rest = tri.map((p, i) => ({p, l: loc[i]}))
  const out = []
  for (let e = 0; e < HOLE.length && rest.length > 2; e++) {
    const [ax, ay] = HOLE[e],
      [bx, by] = HOLE[(e + 1) % HOLE.length],
      side = q => (bx - ax) * (q.l.y - ay) - (by - ay) * (q.l.x - ax) // > 0 is inside
    const inside = [],
      outside = []
    rest.forEach((q, i) => {
      const n = rest[(i + 1) % rest.length],
        u = side(q),
        v = side(n)
      if (u >= 0) inside.push(q)
      if (u <= 0) outside.push(q)
      if (u * v < 0) {
        const k = u / (u - v),
          m = {p: q.p.map((c, j) => c + (n.p[j] - c) * k), l: q.l.clone().lerp(n.l, k)}
        inside.push(m)
        outside.push(m)
      }
    })
    for (let i = 1; i < outside.length - 1; i++) out.push([outside[0].p, outside[i].p, outside[i + 1].p])
    rest = inside
  }
  return out
}
const mesh = tris => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tris.filter(t => new T.Triangle(...t.map(p => new T.Vector3(...p))).getArea() > 2e-6).flat(2), 3))
const sph = (lat, th, r = R) => [C[0] + r * Math.cos(lat) * Math.sin(th), C[1] + r * Math.sin(lat), C[2] + r * Math.cos(lat) * Math.cos(th)]
const LAT = [-57, -41, -24, -7.5, 9, 25.5, 42, 58, 74].map(d => (d * PI) / 180)
const TH = i => ((i + 0.3) / 16) * TAU

/** The ball: every facet is a plate of its own, with a cut edge and a seam to its neighbors. */
function plates(s) {
  const tone = [[], []],
    core = []
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 16; i++) {
      const q = [sph(LAT[j], TH(i)), sph(LAT[j], TH(i + 1)), sph(LAT[j + 1], TH(i + 1)), sph(LAT[j + 1], TH(i))],
        mid = [0, 1, 2].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4)
      const inset = (p, d) => {
        const v = [0, 1, 2].map(k => mid[k] - p[k]),
          l = Math.hypot(...v)
        return p.map((c, k) => c + (v[k] * d) / l)
      }
      const lift = (p, d) => p.map((c, k) => C[k] + (c - C[k]) * (1 + d / R))
      const low = q.map(p => lift(inset(p, 0.0035), -0.012)),
        brim = q.map(p => lift(inset(p, 0.0035), -0.004)),
        top = q.map(p => inset(p, 0.013))
      const t = tone[(i * 3 + j * 5) % 7 < 3 ? 1 : 0]
      const quad = (a, b, c, d) => t.push(...cut([a, b, c]), ...cut([a, c, d]))
      quad(...top)
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4
        quad(brim[k], brim[n], top[n], top[k])
        quad(low[k], low[n], brim[n], brim[k])
      }
      core.push(...cut([q[0], q[1], q[2]].map(p => lift(p, -0.01))), ...cut([q[0], q[2], q[3]].map(p => lift(p, -0.01))))
    }
  put(s, undefined, RED, mesh(tone[0]))
  put(s, undefined, RED2, mesh(tone[1].concat(core)))
  // a belt where the two halves are bolted together
  for (let i = 0; i < 16; i++) {
    const lat = LAT[3],
      a = sph(lat, TH(i), R + 0.002),
      b = sph(lat, TH(i + 1), R + 0.002),
      m = a.map((v, k) => (v + b[k]) / 2)
    if (Math.abs(new T.Vector3(...m).applyMatrix4(INV).x) > 0.24 || m[2] < -3.2) {
      put(s, undefined, RED, tube([a, b], 0.011, {n: 6, straight: true}))
      for (const k of [0.17, 0.5, 0.83]) {
        const p = a.map((v, n) => v + (b[n] - v) * k)
        put(s, frame(p, (Math.atan2(p[0] - C[0], p[2] - C[2]) * 180) / PI, (lat * 180) / PI), BRASS, rivet(0.0075), {turn: AXIS, at: [0, 0, 0.009]})
      }
    }
  }
}

/** A hand of the tenant pressed to a pane: a wide palm and three round finger pads, a little apart. */
function hand(s, M, k, z) {
  const pad = (x, y, rx, ry) => put(s, M, SKIN, ball(1, 1), {at: [x * k, y * k, z], size: [rx * k, ry * k, 0.011]})
  pad(0.01, -0.035, 0.058, 0.04)
  for (const [x, y] of [[-0.052, 0.022], [-0.002, 0.04], [0.05, 0.026]]) {
    pad(x, y, 0.022, 0.025)
    pad(x * 0.55, y * 0.45 - 0.014, 0.017, 0.022)
  }
}
/** A round window: collar into the wall, stepped brass ring with rivets, dark water color behind a domed glass. */
function porthole(s, M, r, n = 8) {
  put(s, M, RED, turned([[r * 1.04, -0.14], [r * 1.04, -0.018], [r * 0.96, -0.008]], 20), {turn: AXIS})
  put(s, M, BRASS, turned([[r, -0.02], [r, 0.014], [r * 0.93, 0.028], [r * 0.82, 0.028], [r * 0.73, 0.018], [r * 0.73, 0.036], [r * 0.68, 0.042], [r * 0.64, 0.034], [r * 0.63, 0.0]], 20), {turn: AXIS})
  put(s, M, DEEP, turned([[r * 0.67, 0.0], [r * 0.5, 0.008], [0, 0.012]], 20), {turn: AXIS})
  put(s, M, PANE, turned([[r * 0.65, 0.028], [r * 0.56, 0.05], [r * 0.38, 0.066], [r * 0.18, 0.074], [0, 0.076]], 20), {turn: AXIS})
  put(s, M, WHITE, ball(r * 0.075, 1), {at: [-r * 0.25, r * 0.26, 0.067], size: [1, 0.7, 0.35]})
  for (let i = 0; i < n; i++) put(s, M, BRASS, rivet(r * 0.065), {turn: AXIS, at: [r * 0.875 * Math.cos((i / n) * TAU + 0.4), r * 0.875 * Math.sin((i / n) * TAU + 0.4), 0.027]})
}
/** Green skin pressed flat against a pane. */
function pressed(s, M, rx, ry, seed, z = 0.02) {
  const g = blob(20, 4, (u, v) => {
    const a = u * TAU,
      k = 1 + 0.16 * Math.sin(3 * a + seed) + 0.08 * Math.sin(5 * a + seed * 2),
      f = Math.sin(v * PI)
    return [rx * k * f * Math.cos(a), ry * k * f * Math.sin(a), -0.012 * Math.cos(v * PI)]
  })
  put(s, M, SKIN, g, {at: [0, 0, z]})
}

function windows(s) {
  porthole(s, frame([-2.27, 1.2, -3.21], 63, 34), 0.12)
  porthole(s, frame([-2.2, 0.91, -3.14], 63, 1), 0.145)
  porthole(s, frame([-2.885, 1.225, -3.02], -12, 24), 0.11)
  porthole(s, frame([-2.97, 0.97, -3.0], -12, 3), 0.13)
  // a stubby finger in the upper right one, a squashed flank in the lower
  const up = frame([-2.27, 1.2, -3.21], 63, 34),
    lo = frame([-2.2, 0.91, -3.14], 63, 1)
  put(s, up, SKIN, tube([[-0.07, -0.05, 0.022], [-0.02, -0.02, 0.03], [0.012, 0.008, 0.032]], t => 0.022 - 0.004 * t, {n: 8}))
  put(s, up, SKIN, ball(0.02, 2), {at: [0.012, 0.008, 0.032], size: [1.1, 1.1, 0.6]})
  hand(s, lo, 0.95, 0.04)
  // the barred window: an oval of two brass frames, three bars bent over the glass
  const M = frame([-2.53, 1.17, -2.95], 15, 30),
    a = 0.23,
    b = 0.175,
    oval = {turn: AXIS, size: [a, 1, b]}
  put(s, M, RED, turned([[1.04, -0.13], [1.04, -0.012], [0.98, -0.004]], 28), oval)
  put(s, M, BRASS, turned([[1, -0.02], [1, 0.018], [0.95, 0.034], [0.85, 0.034], [0.81, 0.024], [0.76, 0.024], [0.76, 0.044], [0.71, 0.05], [0.67, 0.04], [0.66, 0.0]], 32), oval)
  put(s, M, DEEP, turned([[0.7, 0.004], [0.5, 0.012], [0, 0.016]], 24), oval)
  put(s, M, PANE, turned([[0.69, 0.034], [0.55, 0.048], [0.32, 0.058], [0, 0.062]], 24), oval)
  pressed(s, frame([0.05, -0.065, 0]).premultiply(M), 0.1, 0.048, 0.4, 0.024)
  hand(s, frame([-0.07, 0, 0]).premultiply(M), 0.95, 0.04)
  for (const [x, lean] of [[-0.066, -0.014], [0.004, 0.0], [0.074, 0.014]]) {
    const h = b * 0.68 * Math.sqrt(Math.max(0, 1 - (x / (a * 0.68)) ** 2))
    put(s, M, BRASS, tube([[x - lean * 0.4, h + 0.012, 0.038], [x + lean, h * 0.4, 0.075], [x + lean, -h * 0.4, 0.075], [x - lean * 0.4, -h - 0.012, 0.038]], 0.0095, {n: 8}))
  }
  for (let i = 0; i < 10; i++) put(s, M, BRASS, rivet(0.0105), {turn: AXIS, at: [a * 0.9 * Math.cos((i / 10) * TAU + 0.31), b * 0.9 * Math.sin((i / 10) * TAU + 0.31), 0.033]})
}

/** One stone of the door frame: a piece of the arch with a cut front edge. p: inner a, inner b, outer a, outer b. */
function voussoir([ia, ib, oa, ob], z0 = -0.09, z1 = 0.082, c = 0.012) {
  const q = [ia, oa, ob, ib],
    mid = [0, 1].map(k => (ia[k] + ib[k] + oa[k] + ob[k]) / 4),
    in_ = (p, d) => [p[0] + Math.sign(mid[0] - p[0]) * d, p[1] + Math.sign(mid[1] - p[1]) * d]
  return hull(q.flatMap(p => [[...p, z0], [...p, z1 - c], [...in_(p, c), z1]]))
}
function door(s) {
  const at = (r, cy, t) => [r * Math.cos(t), cy + r * Math.sin(t)]
  for (let i = 0; i < 8; i++) {
    const t0 = (i / 8) * PI + 0.002,
      t1 = ((i + 1) / 8) * PI - 0.002
    put(s, DOOR, BRASS, voussoir([at(0.135, 0.005, t0), at(0.135, 0.005, t1), at(0.19, -0.002, t0), at(0.19, -0.002, t1)]))
  }
  for (const e of [-1, 1]) {
    put(s, DOOR, BRASS, voussoir([[e * 0.135, -0.165], [e * 0.135, 0.0], [e * 0.19, -0.165], [e * 0.19, -0.006]]))
    put(s, DOOR, BRASS, block(0.064, 0.03, 0.19, 0.008), {at: [e * 0.163, -0.17, -0.004]})
    // a handle at child height, on two bosses
    const x = e * 0.198
    put(s, DOOR, BRASS, tube([[x - e * 0.012, -0.03, 0.05], [x + e * 0.012, -0.04, 0.072], [x + e * 0.012, -0.085, 0.072], [x - e * 0.012, -0.095, 0.05]], 0.01, {n: 8}))
    for (const y of [-0.03, -0.095]) put(s, DOOR, BRASS, ball(0.017, 0), {at: [x - e * 0.012, y, 0.05]})
  }
  for (const t of [0.19, 0.5, 0.81]) put(s, DOOR, BRASS, rivet(0.0105), {turn: AXIS, at: [...at(0.163, 0, t * PI), 0.082]})
  // the rounded sill
  put(s, DOOR, BRASS, tube([[-0.14, -0.168, 0.07], [0.14, -0.168, 0.07]], 0.019, {n: 10, straight: true}))
  // inside: boards at the back, lining along the arch, a floor
  const wall = (x, w, top) => put(s, DOOR, INSIDE, hull([x, x + w].flatMap((u, i) => [[u + (i ? -0.003 : 0.003), -0.18, -0.15], [u + (i ? -0.003 : 0.003), -0.18, -0.13], [u + (i ? -0.008 : 0.008), top, -0.13], [u + (i ? -0.008 : 0.008), top, -0.15]])), {along: 'y'})
  for (let i = 0; i < 6; i++) wall(-0.168 + i * 0.056, 0.056, 0.17)
  for (let i = 0; i < 8; i++) {
    const t = ((i + 0.5) / 8) * PI
    put(s, DOOR, INSIDE, block(0.062, 0.018, 0.17, 0.005), {at: [...at(0.142, 0.005, t), -0.055], turn: [0, 0, t - PI / 2]})
  }
  for (const e of [-1, 1]) put(s, DOOR, INSIDE, block(0.018, 0.18, 0.17, 0.005), {at: [e * 0.142, -0.08, -0.055]})
  for (let i = 0; i < 4; i++) put(s, DOOR, INSIDE, block(0.068, 0.02, 0.21, 0.005), {at: [-0.103 + i * 0.069, -0.167, -0.035]})
  // a little bulb under the arch
  put(s, DOOR, BRASS, turned([[0.022, 0], [0.02, -0.012], [0.008, -0.018]].reverse(), 10), {at: [-0.05, 0.128, -0.08]})
  put(s, DOOR, LAMP, ball(0.024, 2), {at: [-0.05, 0.098, -0.075]})
  // the Plip on its cushion of green toes, and a rolled note tied with red thread
  const p = new T.Vector3(0.05, -0.157, -0.035).applyMatrix4(DOOR)
  plip(s, p.toArray(), {high: 0.13, turn: -0.15})
  for (const [x, z] of [[-0.008, -0.1], [0.11, -0.104]]) {
    put(s, DOOR, SKIN, ball(0.033, 2), {at: [x, -0.135, z], size: [0.9, 0.85, 1.2]})
    put(s, DOOR, WHITE, ball(0.011, 1), {at: [x, -0.122, z + 0.036], size: [1.2, 0.8, 0.5]})
  }
  const roll = {at: [-0.062, -0.133, -0.01], turn: [0, 0.35, PI / 2]}
  put(s, DOOR, CREAM, turned([[0.016, -0.05], [0.024, -0.047], [0.024, 0.047], [0.016, 0.05], [0.008, 0.042], [0, 0.042]], 14), roll)
  put(s, DOOR, CRIMSON, ring(0.0255, 0.005, {n: 14, m: 5}), {at: roll.at, turn: [0, 0.35 + PI / 2, 0]})
  // three steps with brass noses, worn
  const yaw = frame([-2.53, 0.498, -2.94], 10)
  for (let i = 0; i < 3; i++) {
    const h = 0.047 * (i + 1),
      d = 0.215 - 0.055 * i,
      w = 0.44 - 0.012 * i
    put(s, yaw, STEP, block(w, 0.046, d, 0.007), {at: [0, h - 0.0235, d / 2]})
    put(s, yaw, BRASS, block(w * 0.96, 0.012, 0.016, 0.004), {at: [0, h - 0.004, d - 0.004]})
    for (const e of [-1, 1]) put(s, yaw, BRASS, rivet(0.008), {turn: AXIS, at: [e * (w / 2 - 0.025), h - 0.026, d]})
  }
}

function fittings(s) {
  // base ring on the deck, with bolts
  s.add('brass', turned([[0.375, 0.495], [0.378, 0.522], [0.36, 0.54], [0.352, 0.565], [0.33, 0.575], [0.29, 0.575]], 32), {at: [C[0], 0, C[2]], smooth: 38})
  for (let i = 0; i < 16; i++) {
    const t = ((i + 0.5) / 16) * TAU
    put(s, frame([C[0] + 0.366 * Math.sin(t), 0.522, C[2] + 0.366 * Math.cos(t)], (t * 180) / PI, 25), BRASS, rivet(0.01), {turn: AXIS, at: [0, 0, 0.006]})
  }
  // hatch: red neck, brass lip, open in the middle
  const H = [-2.63, 0, -3.38]
  put(s, undefined, RED, turned([[0.232, 1.36], [0.222, 1.385], [0.214, 1.455]], 24), {at: H})
  put(s, undefined, BRASS, turned([[0.21, 1.375], [0.23, 1.385], [0.232, 1.405], [0.22, 1.41]], 28), {at: H})
  put(s, undefined, BRASS, turned([[0.214, 1.447], [0.24, 1.455], [0.246, 1.475], [0.236, 1.497], [0.205, 1.502], [0.19, 1.49], [0.188, 1.42]], 32), {at: H})
  for (let i = 0; i < 12; i++) {
    const t = ((i + 0.5) / 12) * TAU
    put(s, frame([H[0] + 0.243 * Math.sin(t), 1.474, H[2] + 0.243 * Math.cos(t)], (t * 180) / PI), BRASS, rivet(0.009), {turn: AXIS})
  }
  // the latch at the left that no longer closes, and the hinge at the back
  put(s, frame([-2.855, 1.49, -3.36], -90), BRASS, tube([[0, -0.02, -0.01], [0, 0.04, 0.02], [0, 0.085, 0.015], [0, 0.085, -0.025]], 0.012, {n: 8}))
  put(s, frame([-2.855, 1.49, -3.36], -90), BRASS, ball(0.018, 1), {at: [0, 0.085, -0.025]})
  for (const e of [-0.06, 0.06]) put(s, frame([H[0] + e, 1.485, H[2] - 0.245], 180), BRASS, turned([[0.024, -0.03], [0.026, -0.02], [0.026, 0.02], [0.024, 0.03]], 10), {turn: [0, 0, PI / 2]})
  // the pipe at the back right: a flange at each end, two clamps, a valve wheel
  const path = [[-2.45, 1.3, -3.56], [-2.27, 1.36, -3.7], [-2.17, 1.2, -3.72], [-2.14, 0.95, -3.72], [-2.18, 0.73, -3.72], [-2.39, 0.62, -3.65]]
  put(s, undefined, BRASS, tube(path, 0.047, {n: 10, steps: 24}))
  for (const [p, yaw, pitch] of [[[-2.39, 1.325, -3.615], 125, -10], [[-2.355, 0.624, -3.66], 62, 0]])
    put(s, frame(p, yaw, pitch), BRASS, turned([[0.07, -0.022], [0.078, -0.008], [0.078, 0.012], [0.064, 0.024], [0.05, 0.024]], 16), {turn: AXIS})
  for (const [p, to] of [[[-2.17, 1.19, -3.72], [-2.38, 1.1, -3.6]], [[-2.165, 0.8, -3.72], [-2.36, 0.82, -3.6]]]) {
    put(s, undefined, BRASS, ring(0.055, 0.014, {n: 14, m: 5}), {at: p, turn: [PI / 2, 0, p[1] > 1 ? 0.6 : -0.35]})
    put(s, undefined, BRASS, tube([p, to], 0.018, {n: 8, straight: true}))
  }
  const W = frame([-2.13, 0.98, -3.68], 75)
  put(s, W, BRASS, tube([[0, 0, -0.03], [0, 0, 0.075]], 0.014, {n: 8, straight: true}))
  put(s, W, RED, ring(0.065, 0.012, {n: 18, m: 5}), {at: [0, 0, 0.075]})
  for (let i = 0; i < 3; i++) put(s, W, BRASS, block(0.13, 0.012, 0.01, 0.003), {at: [0, 0, 0.075], turn: [0, 0, (i * PI) / 3]})
  put(s, W, BRASS, ball(0.022, 1), {at: [0, 0, 0.082]})
  // a patch at the back, riveted on
  const P = frame(sph(0.12, PI + 0.2, R), 180 + 11, 7)
  put(s, P, BRASS, block(0.19, 0.15, 0.022, 0.008))
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1]]) put(s, P, BRASS, rivet(0.011), {turn: AXIS, at: [x * 0.072, y * 0.052, 0.012]})
}

export function house(s) {
  plates(s)
  windows(s)
  door(s)
  fittings(s)
}
