// The washroom behind the shelf: three oval mirrors with their lamps, the stone counter with three bowls, and the mat before it.
import {T, V, block, turned, slab, tube, rope, ring, ball} from '../../../../style/pbr/kit.mjs'
import {plip} from '../plip.mjs'
import {BLUE, TEAL, PALE, FOOT, STONE, CORD, GOLD, FLOAT, DEEP, MIRROR, GLINT, FOG, WARM, SOAP, CREAM, WAVE, MAT, drape, ribbon, border, stud, TAU, PI} from './common.mjs'
import {bottle} from './shelf.mjs'

const X = [5.95, 7.02, 8.08],
  TOP = 0.78,
  ZW = -7.5 // the face of the wall

function wall(s) {
  for (let i = 0; i < 16; i++) {
    const h = 4.4
    s.add('paintedWood', block(0.246, h, 0.05, 0.008), {at: [5.125 + i * 0.25, h / 2, ZW - 0.028 - (i % 3) * 0.003], ...TEAL})
  }
  // the beam to the left, high enough to walk under
  for (let i = 0; i < 16; i++) s.add('paintedWood', block(0.128, 2.3, 0.05, 0.007), {at: [2.97 + i * 0.131, 3.25, ZW - 0.025 - (i % 2) * 0.004], ...BLUE})
  s.add('wood', block(2.15, 0.09, 0.1, 0.014), {at: [3.95, 2.145, ZW - 0.01], ...PALE})
}

/** An oval part of a mirror: a circle of radius 0.5 stretched to w by h. */
const oval = (w, h) => [w, h, 1]
function mirror(s, x, y, w, h, i) {
  const face = [PI / 2, 0, 0]
  s.add('brass', turned([[0.5, 0], [0.5, 0.044], [0.476, 0.07], [0.428, 0.074], [0.404, 0.052], [0.4, 0.035]], 28), {at: [x, y, ZW], turn: face, size: [w, 1, h], ...GOLD})
  s.add('steel', turned([[0.402, 0], [0.402, 0.03], [0.375, 0.042], [0, 0.042]], 28), {at: [x, y, ZW], turn: face, size: [w, 1, h], ...MIRROR})
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU
    s.add('brass', stud(0.026, 0.026, 8), {at: [x + 0.47 * w * Math.cos(a), y + 0.47 * h * Math.sin(a), ZW + 0.064], turn: face, ...GOLD})
  }
  const glass = ZW + 0.046
  if (i === 0) fogged(s, x, y, w, h, glass)
  else streak(s, x, y, w, h, glass + 0.001)
  // drops that run on the glass
  const rnd = n => Math.abs(Math.sin(n * 127.1 + i * 311.7) * 43758.5453) % 1
  for (let k = 0; k < 22; k++) {
    const a = rnd(k) * TAU,
      r = 0.34 * Math.sqrt(rnd(k + 40)),
      [px, py] = [x + r * w * Math.cos(a), y + r * h * Math.sin(a)]
    if (i === 0 && py < y + h * 0.14) continue
    s.add('steel', ball(0.006 + 0.008 * rnd(k + 80), 0), {at: [px, py, glass + 0.001], size: [1, 1.4, 0.45], ...GLINT})
  }
}
/** One band of light across the glass, leaning 35 degrees: without it a mirror does not read as glass from afar. */
function streak(s, x, y, w, h, z) {
  let pts = Array.from({length: 40}, (_, i) => [0.372 * w * Math.cos((i / 40) * TAU), 0.372 * h * Math.sin((i / 40) * TAU)])
  const c = Math.cos((35 * PI) / 180),
    d = Math.sin((35 * PI) / 180)
  // cut the oval down to the band: keep what lies within 8 cm of the leaning line
  for (const e of [1, -1]) {
    const far = p => e * (c * (p[0] - 0.07 * w) - d * p[1]) - 0.08,
      out = []
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length],
        [a, b] = [far(p), far(q)]
      if (a <= 0) out.push(p)
      if (a * b < 0) out.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)])
    })
    pts = out
  }
  s.add('steel', new T.ShapeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p)))), {at: [x, y, z], ...GLINT})
}
/** Steam on the lower two thirds, and somebody has drawn a Plip in it with a finger. */
function fogged(s, x, y, w, h, z) {
  const rx = 0.373 * w,
    ry = 0.373 * h,
    edge = []
  for (let i = 0; i <= 24; i++) {
    const a = PI - 0.34 + (i / 24) * (PI + 0.68)
    edge.push([rx * Math.cos(a), ry * Math.sin(a)])
  }
  for (let i = 1; i < 10; i++) edge.push([rx * Math.cos(0.34) * (1 - i / 5), ry * Math.sin(0.34) + 0.022 * Math.sin(i * 2.1)])
  s.add('steel', new T.ShapeGeometry(new T.Shape(edge.map(p => new T.Vector2(...p)))), {at: [x, y, z + 0.002], ...FOG})
  const Z = z + 0.004,
    cx = x,
    cy = y - 0.14,
    line = (pts, wide = 0.022) => s.add('steel', ribbon(new T.CatmullRomCurve3(pts.map(([a, b]) => V(cx + a, cy + b, Z))).getPoints(pts.length * 5), wide), {...MIRROR})
  // body with its curl, two eyes, two little fins, a smile
  line([[0.045, 0.27], [-0.005, 0.305], [-0.035, 0.27], [0, 0.21], [0.09, 0.12], [0.165, 0.0], [0.155, -0.11], [0.06, -0.175], [-0.07, -0.172], [-0.16, -0.105], [-0.168, 0.005], [-0.09, 0.12], [-0.02, 0.19]])
  for (const e of [-1, 1]) {
    line([[e * 0.058, 0.03], [e * 0.06, -0.002]], 0.034)
    line([[e * 0.16, -0.05], [e * 0.225, -0.02], [e * 0.215, -0.075], [e * 0.155, -0.09]], 0.018)
  }
  line([[-0.04, -0.07], [0, -0.09], [0.04, -0.07]], 0.016)
  // one drop has run down from the curl
  line([[0.046, 0.268], [0.052, 0.2], [0.047, 0.15], [0.053, 0.115]], 0.009)
  s.add('steel', ball(0.014, 1), {at: [cx + 0.053, cy + 0.105, Z], size: [1, 1.3, 0.2], ...MIRROR})
}

/** A hooded lamp on an arm; the middle one is a lantern with a cage. */
function lamp(s, x, y, tall) {
  const z = -7.25,
    plate = tall ? y - 0.02 : y - 0.04
  s.add('brass', turned([[0.075, 0], [0.075, 0.015], [0.055, 0.03], [0, 0.03]], 10), {at: [x, plate, ZW], turn: [PI / 2, 0, 0], ...GOLD})
  s.add('brass', tube([[x, plate, ZW + 0.02], [x, plate + 0.13, -7.39], [x, y + (tall ? 0.2 : 0.11), z]], 0.018, {n: 6, steps: 8}), {...GOLD})
  if (tall) {
    s.add('brass', turned([[0.135, 0.07], [0.17, 0.08], [0.16, 0.105], [0.1, 0.165], [0.045, 0.19], [0.03, 0.215], [0.045, 0.235], [0, 0.265]], 10), {at: [x, y, z], ...GOLD})
    s.add('lamp', turned([[0, -0.15], [0.085, -0.145], [0.125, -0.07], [0.13, 0.02], [0.11, 0.08], [0, 0.085]], 10), {at: [x, y, z], ...WARM})
    for (let i = 0; i < 6; i++) {
      const a = ((i + 0.5) / 6) * TAU,
        c = Math.sin(a),
        d = Math.cos(a)
      s.add('brass', tube([[x + 0.135 * c, y + 0.085, z + 0.135 * d], [x + 0.148 * c, y - 0.04, z + 0.148 * d], [x + 0.092 * c, y - 0.155, z + 0.092 * d]], 0.01, {n: 4, steps: 4}), {...GOLD})
    }
    s.add('brass', turned([[0, -0.21], [0.03, -0.195], [0.02, -0.18], [0.1, -0.165], [0.105, -0.14], [0.075, -0.135]], 10), {at: [x, y, z], ...GOLD})
  } else {
    s.add('brass', turned([[0.19, -0.015], [0.205, 0.0], [0.19, 0.025], [0.155, 0.075], [0.085, 0.115], [0.03, 0.125], [0.025, 0.145], [0.042, 0.163], [0, 0.185]], 12), {at: [x, y, z], ...GOLD})
    s.add('brass', turned([[0.175, 0], [0.19, -0.015]], 12), {at: [x, y, z], ...GOLD})
    s.add('lamp', turned([[0, -0.175], [0.08, -0.16], [0.135, -0.11], [0.155, 0], [0.1, 0.02]], 12), {at: [x, y, z], ...WARM})
    s.add('brass', stud(0.022, 0.03, 8), {at: [x, y - 0.168, z], turn: [PI, 0, 0], ...GOLD})
  }
}

function tap(s, x) {
  const z = -7.33,
    y = TOP
  s.add('brass', turned([[0.052, 0], [0.052, 0.018], [0.032, 0.036], [0.026, 0.09], [0.036, 0.105], [0.026, 0.12]], 10), {at: [x, y, z], ...GOLD})
  s.add('brass', tube([[x, y + 0.1, z], [x, y + 0.27, z], [x, y + 0.345, z + 0.06], [x, y + 0.34, z + 0.15], [x, y + 0.265, z + 0.19]], 0.025, {n: 8, steps: 20}), {...GOLD})
  s.add('brass', turned([[0.033, 0], [0.033, 0.035], [0.025, 0.045]], 8), {at: [x, y + 0.228, z + 0.19], ...GOLD})
  s.add('brass', tube([[x - 0.23, y + 0.125, z], [x + 0.23, y + 0.125, z]], 0.02, {n: 8, straight: true}), {...GOLD})
  for (const e of [-1, 1]) {
    s.add('brass', turned([[0.04, 0], [0.04, 0.014], [0.018, 0.03], [0.03, 0.065], [0.02, 0.095], [0.028, 0.112], [0.028, 0.14], [0, 0.15]], 8), {at: [x + e * 0.155, y, z], ...GOLD})
    const c = [x + e * 0.245, y + 0.125, z]
    s.add('brass', turned([[0, -0.03], [0.03, -0.022], [0.03, 0.022], [0, 0.03]], 8), {at: c, turn: [0, 0, PI / 2], ...GOLD})
    s.add('brass', block(0.02, 0.1, 0.022, 0.006), {at: [c[0] + e * 0.012, c[1], c[2]], ...GOLD})
    s.add('brass', block(0.02, 0.022, 0.1, 0.006), {at: [c[0] + e * 0.012, c[1], c[2]], ...GOLD})
  }
}
function soap(s, x, z = -7.14) {
  s.add('ceramic', turned([[0.065, 0], [0.085, 0.018], [0.085, 0.175], [0.068, 0.215], [0.032, 0.232], [0.032, 0.25], [0, 0.25]], 8, {start: PI / 8}), {at: [x, TOP, z], size: 1.12, ...SOAP})
  s.add('brass', turned([[0.038, 0], [0.038, 0.028], [0.014, 0.036], [0.012, 0.075], [0.032, 0.08], [0.032, 0.102], [0, 0.106]], 8), {at: [x, TOP + 0.272, z], ...GOLD})
  s.add('brass', tube([[x, TOP + 0.364, z], [x - 0.055, TOP + 0.367, z + 0.02], [x - 0.075, TOP + 0.344, z + 0.027]], 0.01, {n: 6, steps: 6}), {...GOLD})
}

function counter(s) {
  // the top: one thick slab of pale stone with three oval bowls cut into it
  const hole = x => Array.from({length: 18}, (_, i) => [x + 0.29 * Math.cos((-i / 18) * TAU), 7.02 + 0.158 * Math.sin((-i / 18) * TAU)])
  const top = slab([[5, 6.87], [5.1, 6.775], [8.9, 6.775], [9, 6.87], [9, 7.51], [5, 7.51]], 0.15, 0.028, {holes: X.map(hole)})
  s.add('stone', top, {at: [0, TOP - 0.15, 0], turn: [-PI / 2, 0, 0], ...STONE})
  X.forEach(x => {
    s.add('stone', turned([[0.292, 0], [0.265, -0.035], [0.2, -0.068], [0.09, -0.082], [0, -0.084]], 18), {at: [x, TOP - 0.008, -7.02], size: [1, 1, 0.55], smooth: 55, ...STONE})
    s.add('brass', turned([[0.033, 0], [0.028, 0.008], [0.012, 0.004], [0, 0.009]], 8), {at: [x, TOP - 0.091, -7.02], ...GOLD})
    // a raised stone lip around each bowl
    s.add('stone', ring(0.3, 0.014, {n: 20, m: 5}), {at: [x, TOP - 0.002, -7.02], turn: [PI / 2, 0, 0], size: [1, 0.56, 0.8], ...STONE})
    tap(s, x)
  })
  // back splash
  s.add('stone', block(4, 0.09, 0.045, 0.012), {at: [7, TOP + 0.04, ZW + 0.018], ...STONE})
  // the front: blue boards between posts, on a damp plinth
  for (let i = 0; i < 30; i++) s.add('paintedWood', block(0.127, 0.55, 0.035, 0.007), {at: [5.07 + i * 0.1331, 0.365, -6.86 - (i % 3) * 0.003], ...BLUE})
  for (let i = 0; i < 4; i++) s.add('paintedWood', block(0.035, 0.55, 0.15, 0.007), {at: [5.02, 0.365, -6.95 - i * 0.156], ...BLUE})
  for (const x of [5.02, 8.98]) s.add('paintedWood', block(0.07, 0.57, 0.07, 0.012), {at: [x, 0.365, -6.855], ...TEAL})
  s.add('moss', block(4.02, 0.12, 0.07, 0.02), {at: [7, 0.06, -6.845], ...FOOT})
  s.add('brass', block(4.03, 0.022, 0.082, 0.007), {at: [7, 0.125, -6.845], ...GOLD})
  s.add('moss', block(0.07, 0.1, 0.66, 0.018), {at: [5.01, 0.05, -7.17], ...FOOT})
  for (let i = 0; i < 9; i++) s.add('brass', stud(0.014), {at: [5.1 + i * 0.475, 0.05, -6.81], turn: [PI / 2, 0, 0], ...GOLD})
}

/** A brass rail on two rosettes with a hand towel folded over it. */
function rail(s, x, {lean = 0, seed = 1, off = 0} = {}) {
  const y = 0.555,
    z = -6.74
  s.add('brass', tube([[x - 0.42, y, z], [x + 0.42, y, z]], 0.019, {n: 8, straight: true}), {...GOLD})
  for (const e of [-1, 1]) {
    s.add('brass', turned([[0.052, 0], [0.052, 0.014], [0.028, 0.03], [0.022, 0.085], [0, 0.09]], 10), {at: [x + e * 0.41, y, -6.842], turn: [PI / 2, 0, 0], ...GOLD})
    s.add('brass', ball(0.031, 1), {at: [x + e * 0.425, y, z], ...GOLD})
  }
  const t = drape({x: x + off, y, z, wide: 0.46, front: 0.43, back: 0.26, r: 0.031, t: 0.024, fold: 0.011, lean, seed})
  s.add('cloth', t.cloth, {...CREAM})
  for (const g of border((u, v) => t.on(u, 0.31 - v), {swells: 3, high: 0.048, wide: 0.02})) s.add('cloth', g, {...WAVE})
}

function counterThings(s) {
  soap(s, 6.36)
  soap(s, 7.45)
  bottle(s, [5.35, TOP, -7.3], 0.85, FLOAT)
  bottle(s, [5.19, TOP, -7.17], 0.6, DEEP)
  s.add('ceramic', turned([[0, 0], [0.04, 0], [0.052, 0.09], [0.046, 0.095], [0.04, 0.02], [0, 0.015]], 10), {at: [5.48, TOP, -7.05], ...SOAP})
  // the drying Plip on its cloth
  s.add('cloth', block(0.23, 0.022, 0.18, 0.009), {at: [6.52, TOP + 0.009, -6.91], turn: [0, 0.2, 0], ...WAVE})
  plip(s, [6.52, TOP + 0.02, -6.91], {high: 0.15, turn: -0.5})
  // a scrubbing brush that lies where it was left
  s.add('wood', block(0.23, 0.035, 0.08, 0.015), {at: [8.55, TOP + 0.055, -6.92], turn: [0, -0.35, 0], ...PALE})
  for (let i = 0; i < 6; i++) for (const e of [-0.02, 0.02]) s.add('rope', block(0.022, 0.04, 0.024, 0.004), {at: [8.55 + (i - 2.5) * 0.031 * Math.cos(0.35) + e * Math.sin(-0.35), TOP + 0.019, -6.92 + (i - 2.5) * 0.031 * Math.sin(0.35) + e * Math.cos(0.35)], turn: [0, -0.35, 0], ...CORD})
  // a dish with a worn cake of soap
  s.add('ceramic', turned([[0, 0], [0.055, 0], [0.085, 0.028], [0.074, 0.03], [0.055, 0.012], [0, 0.012]], 12), {at: [7.62, TOP, -6.91], size: [1.25, 1, 0.85], ...SOAP})
  s.add('cloth', block(0.1, 0.04, 0.062, 0.017), {at: [7.62, TOP + 0.033, -6.91], turn: [0, 0.4, 0], ...CREAM})
}

/** The mat: corners cut, edges at 45 degrees, a line around and a spiral like a curled wave. */
function mat(s) {
  const [w, d, c] = [0.8, 0.4, 0.11]
  const shape = [[-w + c, -d], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c], [-w, -d + c]]
  s.add('cloth', slab(shape, 0.022, 0.01), {at: [5.3, 0, -5.3], turn: [-PI / 2, 0, 0], ...MAT})
  const flat = (x, z) => [5.3 + x, 0.0235, -5.3 + z]
  const inner = [...shape, shape[0]].map(([x, y]) => flat(x * 0.89, y * 0.82))
  for (let i = 0; i < inner.length - 1; i++) s.add('cloth', ribbon([inner[i], inner[i + 1]], 0.028, [0, 1, 0]), {...CREAM})
  const spiral = Array.from({length: 48}, (_, i) => {
    const t = i / 47,
      a = t * TAU * 2.1,
      r = 0.035 + 0.235 * t
    return flat(0.25 + r * Math.cos(a) * 1.25, r * Math.sin(a) * 0.95)
  })
  s.add('cloth', ribbon(spiral, 0.06, [0, 1, 0]), {...CREAM})
  for (const [dz, k] of [[0.02, 1], [0.15, 0.7]]) {
    const tail = Array.from({length: 17}, (_, i) => {
      const t = i / 16
      return flat(-0.6 + 0.6 * t, dz + 0.09 * k * Math.sin(t * PI * 1.7) + 0.05 * t)
    })
    s.add('cloth', ribbon(tail, 0.035 * k, [0, 1, 0]), {...CREAM})
  }
}

/** The toilet stalls are the old ones; only the wall a guest sees gets the blue boards, a rail on top and a damp foot. */
function stallWall(s) {
  for (let i = 0; i < 18; i++) s.add('paintedWood', block(0.03, 1.92, 0.127, 0.007), {at: [4.782 - (i % 3) * 0.003, 0.99, -4.587 + i * 0.133], ...BLUE})
  s.add('wood', block(0.07, 0.08, 2.42, 0.016), {at: [4.775, 1.99, -3.455], ...PALE})
  s.add('moss', block(0.06, 0.1, 2.42, 0.016), {at: [4.775, 0.05, -3.455], ...FOOT})
}

export function basins(s) {
  stallWall(s)
  wall(s)
  mirror(s, 5.98, 1.75, 0.97, 1.33, 0)
  mirror(s, 7.04, 1.77, 1.04, 1.42, 1)
  mirror(s, 8.1, 1.75, 0.97, 1.33, 2)
  lamp(s, 5.89, 2.54, false)
  lamp(s, 6.87, 2.66, true)
  lamp(s, 7.9, 2.57, false)
  counter(s)
  counterThings(s)
  rail(s, 5.93, {seed: 1})
  rail(s, 7.2, {lean: 0.09, seed: 4, off: 0.05})
  // a ring for a wet cloth at the near corner
  s.add('brass', stud(0.035, 0.02, 8), {at: [5.3, 0.52, -6.84], turn: [PI / 2, 0, 0], ...GOLD})
  s.add('brass', ring(0.07, 0.012, {n: 14, m: 6}), {at: [5.3, 0.44, -6.82], ...GOLD})
  mat(s)
}
