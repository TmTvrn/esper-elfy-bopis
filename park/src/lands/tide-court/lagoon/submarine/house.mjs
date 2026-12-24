// The red house: an enamel ball of ten long plates with a bolted belt on a brass base ring, a low hatch with one brass lip on top.
// Front: a barred oval window and an arched door in one brass band with a handle each side, a rounded sill, three worn steps.
// Sides: two round portholes each, domed dark water with a crescent of light. Back: a pipe lying along the ball with a flange at each
// end, and a riveted patch. Inside: boards, a small warm lamp, a Plip, a rolled note.
import {T, block, hull, turned, tube, ring, ball, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {plip} from '../plip.mjs'
import {BRASS, RED, RED2, PANES, CREAM, CRIMSON, WHITE, LAMP, STEP, frame, put, rivet, AXIS} from './lib.mjs'

const INSIDE = ['wood', {a: '#e0a05a', b: '#7a3a18', c: '#ffd090', along: 'y', wear: 0.3}]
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

/** The ball: ten long plates with a seam up and down, facets between, and a bolted belt around the middle. */
function plates(s) {
  const tone = [[], []],
    core = [],
    W = TAU / 10,
    gap = 0.0035 / R,
    cham = 0.013 / R
  for (let i = 0; i < 10; i++) {
    const a = TH(0) + i * W,
      t = tone[i % 2]
    const quad = (p, q, u, v) => t.push(...cut([p, q, u]), ...cut([p, u, v]))
    // across the plate: down into the seam, the cut edge, two facets, and the same again
    const cols = [[a + gap, R - 0.015], [a + gap, R - 0.006], [a + gap + cham, R], [a + W / 2, R], [a + W - gap - cham, R], [a + W - gap, R - 0.006], [a + W - gap, R - 0.015]]
    for (let j = 0; j < 8; j++) {
      for (let k = 0; k < cols.length - 1; k++) {
        const [t0, r0] = cols[k],
          [t1, r1] = cols[k + 1]
        quad(sph(LAT[j], t0, r0), sph(LAT[j], t1, r1), sph(LAT[j + 1], t1, r1), sph(LAT[j + 1], t0, r0))
      }
      for (const [t0, t1] of [[a, a + W / 2], [a + W / 2, a + W]]) {
        const q = [sph(LAT[j], t0, R - 0.012), sph(LAT[j], t1, R - 0.012), sph(LAT[j + 1], t1, R - 0.012), sph(LAT[j + 1], t0, R - 0.012)]
        core.push(...cut([q[0], q[1], q[2]]), ...cut([q[0], q[2], q[3]]))
      }
    }
  }
  put(s, undefined, RED, mesh(tone[0]))
  put(s, undefined, RED2, mesh(tone[1].concat(core)))
  // the belt at y 0.86
  const lat = Math.asin((0.86 - C[1]) / R)
  for (let i = 0; i < 20; i++) {
    const a = sph(lat, TH(0) + (i * TAU) / 20, R + 0.002),
      b = sph(lat, TH(0) + ((i + 1) * TAU) / 20, R + 0.002),
      m = a.map((v, k) => (v + b[k]) / 2)
    if (Math.abs(new T.Vector3(...m).applyMatrix4(INV).x) < 0.24 && m[2] > -3.2) continue
    put(s, undefined, RED, tube([a, b], 0.017, {n: 6, straight: true}))
    put(s, frame(m, (Math.atan2(m[0] - C[0], m[2] - C[2]) * 180) / PI, (lat * 180) / PI), BRASS, rivet(0.0125), {turn: AXIS, at: [0, 0, 0.015]})
  }
}

/** An oval band swept around (a, b): profile is [[how far inside the outline, height]], from outside to inside. */
function band(a, b, profile, n = 36) {
  const pos = []
  const at = (i, [off, z]) => [(a - off) * Math.cos((i / n) * TAU), (b - off) * Math.sin((i / n) * TAU), z]
  for (let i = 0; i < n; i++)
    for (let k = 0; k < profile.length - 1; k++) {
      const [A, B, C2, D] = [at(i, profile[k]), at(i + 1, profile[k]), at(i + 1, profile[k + 1]), at(i, profile[k + 1])]
      pos.push(...A, ...B, ...C2, ...A, ...C2, ...D)
    }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
const RING = [[0, -0.02], [0, 0.02], [0.008, 0.03], [0.027, 0.03], [0.035, 0.022], [0.035, 0]]
/** A window: a flat brass ring with small rivets, a domed pane darker toward its edge, a crescent of light at the upper left. */
function pane(s, M, a, b, rivets) {
  const ia = a - 0.035,
    ib = b - 0.035,
    high = 0.4 * ib,
    n = a === b ? 24 : 32
  put(s, M, BRASS, band(a, b, RING, n))
  const z = k => high * Math.sqrt(Math.max(0, 1 - k * k)) // the dome at k of the way out
  ;[[1.0, 0.74], [0.74, 0.48], [0.48, 0]].forEach(([from, to], i) => {
    const profile = [from, (from + to) / 2, to].map(k => [k, z(k)])
    put(s, M, PANES[i], turned(profile, n), {turn: AXIS, size: [ia, 1, ib]})
  })
  const moon = Array.from({length: 7}, (_, i) => {
    const w = PI * (0.6 + 0.32 * (i / 6))
    return [ia * 0.62 * Math.cos(w), ib * 0.62 * Math.sin(w), z(0.62) + 0.003]
  })
  put(s, M, WHITE, tube(moon, t => 0.0015 + ib * 0.055 * Math.sin(PI * t), {n: 5, steps: 8}))
  for (let i = 0; i < rivets; i++) put(s, M, BRASS, rivet(0.008), {turn: AXIS, at: [(a - 0.0175) * Math.cos((i / rivets) * TAU + 0.4), (b - 0.0175) * Math.sin((i / rivets) * TAU + 0.4), 0.029]})
}
function porthole(s, M, r) {
  put(s, M, RED, turned([[r * 1.04, -0.14], [r * 1.04, -0.018], [r * 0.96, -0.008]], 20), {turn: AXIS})
  pane(s, M, r, r, 8)
}

function windows(s) {
  porthole(s, frame([-2.27, 1.2, -3.21], 63, 34), 0.12)
  porthole(s, frame([-2.2, 0.91, -3.14], 63, 1), 0.145)
  porthole(s, frame([-2.885, 1.225, -3.02], -12, 24), 0.11)
  porthole(s, frame([-2.97, 0.97, -3.0], -12, 3), 0.13)
  // the barred window
  const M = frame([-2.53, 1.17, -2.95], 15, 30),
    a = 0.23,
    b = 0.175
  put(s, M, RED, turned([[1.04, -0.13], [1.04, -0.012], [0.98, -0.004]], 28), {turn: AXIS, size: [a, 1, b]})
  pane(s, M, a, b, 10)
  const dome = (x, y) => 0.4 * (b - 0.035) * Math.sqrt(Math.max(0, 1 - (x / (a - 0.035)) ** 2 - (y / (b - 0.035)) ** 2))
  for (const [x, lean] of [[-0.066, -0.014], [0.004, 0.0], [0.074, 0.014]]) {
    const h = (b - 0.03) * Math.sqrt(1 - (x / (a - 0.03)) ** 2)
    const pts = [1, 0.6, 0.2, -0.2, -0.6, -1].map(k => {
      const px = x + lean * (1 - k * k)
      return [px, h * k, Math.abs(k) === 1 ? 0.028 : dome(px, h * k) + 0.014]
    })
    put(s, M, BRASS, tube(pts, 0.0095, {n: 8, steps: 15}))
  }
}

/** One band for the whole door frame: up one jamb, over the arch and down the other, with cut front edges. */
function doorFrame() {
  const inner = 0.135,
    wide = 0.045,
    path = [[1, -0.165, 0], ...Array.from({length: 13}, (_, i) => [Math.cos((i / 12) * PI), Math.sin((i / 12) * PI), 1]), [-1, -0.165, 0]]
  const P = (i, r, z) => {
    const [c, v, arch] = path[i]
    return arch ? [r * c, 0.005 + r * v, z] : [r * c, v, z]
  }
  const profile = [[inner + wide, -0.09], [inner + wide, 0.07], [inner + wide - 0.012, 0.082], [inner + 0.012, 0.082], [inner, 0.07], [inner, -0.09]],
    pos = []
  for (let i = 0; i < path.length - 1; i++)
    for (let k = 0; k < profile.length - 1; k++) {
      const [A, B, C2, D] = [P(i, ...profile[k]), P(i + 1, ...profile[k]), P(i + 1, ...profile[k + 1]), P(i, ...profile[k + 1])]
      pos.push(...A, ...B, ...C2, ...A, ...C2, ...D)
    }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
function door(s) {
  const at = (r, cy, t) => [r * Math.cos(t), cy + r * Math.sin(t)]
  put(s, DOOR, BRASS, doorFrame())
  for (const [x, y] of [[0.158, -0.11], [-0.158, -0.11], ...[0.08, 0.29, 0.5, 0.71, 0.92].map(t => at(0.158, 0.005, t * PI))]) put(s, DOOR, BRASS, rivet(0.0095), {turn: AXIS, at: [x, y, 0.082]})
  for (const e of [-1, 1]) {
    put(s, DOOR, BRASS, block(0.064, 0.03, 0.19, 0.008), {at: [e * 0.158, -0.17, -0.004]})
    // a handle at child height, on two bosses
    const x = e * 0.19
    put(s, DOOR, BRASS, tube([[x - e * 0.012, -0.03, 0.05], [x + e * 0.012, -0.04, 0.072], [x + e * 0.012, -0.085, 0.072], [x - e * 0.012, -0.095, 0.05]], 0.01, {n: 8}))
    for (const y of [-0.03, -0.095]) put(s, DOOR, BRASS, ball(0.017, 0), {at: [x - e * 0.012, y, 0.05]})
  }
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
  // the little lamp hung under the arch, where the light of the door comes from
  put(s, DOOR, BRASS, turned([[0.006, 0.1], [0.008, 0.132], [0.024, 0.14]], 10), {at: [0, 0, -0.055]})
  put(s, DOOR, LAMP, ball(0.027, 2), {at: [0, 0.082, -0.055]})
  // the Plip and a rolled note tied with red thread
  const p = new T.Vector3(0.05, -0.157, -0.035).applyMatrix4(DOOR)
  plip(s, p.toArray(), {high: 0.13, turn: -0.15})
  const roll = {at: [-0.062, -0.133, -0.01], turn: [0, 0.35, PI / 2]}
  put(s, DOOR, CREAM, turned([[0.016, -0.05], [0.024, -0.047], [0.024, 0.047], [0.016, 0.05], [0.008, 0.042], [0, 0.042]], 14), roll)
  put(s, DOOR, CRIMSON, ring(0.0255, 0.005, {n: 14, m: 5}), {at: roll.at, turn: [0, 0.35 + PI / 2, 0]})
  // three worn steps
  const yaw = frame([-2.53, 0.498, -2.94], 10)
  for (let i = 0; i < 3; i++) {
    const h = 0.047 * (i + 1),
      d = 0.16 - 0.05 * i,
      w = 0.38 - 0.012 * i
    put(s, yaw, STEP, block(w, 0.046, d, 0.009), {at: [0, h - 0.0235, d / 2]})
    for (const e of [-1, 1]) put(s, yaw, BRASS, rivet(0.008), {turn: AXIS, at: [e * (w / 2 - 0.025), h - 0.024, d]})
  }
}

function fittings(s) {
  // base ring on the deck, with bolts
  s.add('brass', turned([[0.375, 0.495], [0.378, 0.522], [0.36, 0.54], [0.352, 0.565], [0.33, 0.575], [0.29, 0.575]], 32), {at: [C[0], 0, C[2]], smooth: 38})
  for (let i = 0; i < 16; i++) {
    const t = ((i + 0.5) / 16) * TAU
    put(s, frame([C[0] + 0.366 * Math.sin(t), 0.522, C[2] + 0.366 * Math.cos(t)], (t * 180) / PI, 25), BRASS, rivet(0.01), {turn: AXIS, at: [0, 0, 0.006]})
  }
  // hatch: a low red neck and one brass lip, open in the middle
  const H = [-2.63, 0, -3.38]
  put(s, undefined, RED, turned([[0.232, 1.36], [0.22, 1.39], [0.214, 1.435]], 24), {at: H})
  put(s, undefined, BRASS, turned([[0.214, 1.43], [0.24, 1.436], [0.246, 1.455], [0.236, 1.476], [0.205, 1.481], [0.19, 1.47], [0.188, 1.4]], 32), {at: H})
  for (let i = 0; i < 12; i++) {
    const t = ((i + 0.5) / 12) * TAU
    put(s, frame([H[0] + 0.243 * Math.sin(t), 1.454, H[2] + 0.243 * Math.cos(t)], (t * 180) / PI), BRASS, rivet(0.009), {turn: AXIS})
  }
  // the latch at the left that no longer closes, and the hinge at the back
  put(s, frame([-2.855, 1.468, -3.36], -90), BRASS, tube([[0, -0.02, -0.01], [0, 0.04, 0.02], [0, 0.085, 0.015], [0, 0.085, -0.025]], 0.012, {n: 8}))
  put(s, frame([-2.855, 1.468, -3.36], -90), BRASS, ball(0.018, 1), {at: [0, 0.085, -0.025]})
  for (const e of [-0.06, 0.06]) put(s, frame([H[0] + e, 1.464, H[2] - 0.245], 180), BRASS, turned([[0.024, -0.03], [0.026, -0.02], [0.026, 0.02], [0.024, 0.03]], 10), {turn: [0, 0, PI / 2]})
  // the pipe at the back right lies along the ball, from the neck down to the base ring, a flange at each end
  const th = (116 * PI) / 180,
    path = [65, 48, 25, 0, -25, -46].map(d => sph((d * PI) / 180, th, R + 0.042))
  put(s, undefined, BRASS, tube(path, 0.0375, {n: 10, steps: 24}))
  for (const [end, next] of [[path[0], path[1]], [path[5], path[4]]]) {
    const way = new T.Vector3(...next).sub(new T.Vector3(...end)).normalize(),
      F = new T.Matrix4().compose(new T.Vector3(...end), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), way), new T.Vector3(1, 1, 1))
    put(s, F, BRASS, turned([[0.052, -0.016], [0.058, -0.004], [0.058, 0.014], [0.046, 0.024], [0.036, 0.024]], 14), {turn: AXIS})
  }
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
