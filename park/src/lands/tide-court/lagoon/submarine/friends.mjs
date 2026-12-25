// Who lives here and who lies around (see refs/cushions/tenant.webp, wave-bolster.webp, drop-cushion.webp):
//   tenant       a shy round lime-green pebble head peeking from the hatch: two tiny soft bumps on top, one very large eye with a dark
//                blue iris under a heavy drooping upper lid, eight small fingers resting over the rim, four pale freckles on the back.
//   pebble       the teal spotted floor cushion: sewn cloth with soft folds, flat deck belly, cream piping, nine dots, carry loop.
//   drop         an orange quilted water-drop cushion tipped 20° right: center sat-on dent, two stitched ripple arcs, perimeter piping.
//   wave bolster a plump ruby cloth bolster rolled into one breaking-wave curl with a flat left lip, 5 cm eye with a sewn cream button,
//                and cream piping along both side edges.
import {T, turned, tube, ball, ring, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {SKIN, WHITE, EYE, PUPIL, CREAM, SEA, ORANGE, frame, put, blob, AXIS} from './lib.mjs'

const RUBY = ['cloth', {a: '#c8231a', b: '#7a120e', c: '#e8583c', k: [240, 0.45], smooth: 50, wear: 0.28}]
const IRIS = ['eye', {a: '#1c3a6e', smooth: 60}]

export function creature(s) {
  const at = [-2.625, 1.338, -3.37],
    M = frame(at, 38).scale(new T.Vector3(1.07, 1.07, 1.07))
  // round lime-green head like a wet river pebble, sitting high enough for the full eye to clear the hatch rim
  const prof = [
    [0.145, 0.03],
    [0.165, 0.105],
    [0.168, 0.175],
    [0.154, 0.24],
    [0.118, 0.29],
    [0.064, 0.318],
    [0, 0.328],
  ]
  put(s, M, SKIN, turned(prof, 20), {size: [0.96, 1, 0.92]})
  // two little soft rounded bumps on top (no hose, no horns)
  for (const side of [-1, 1]) {
    put(s, M, SKIN, ball(0.023, 1), {at: [side * 0.038, 0.332, -0.006], turn: [0, 0, side * -0.22], size: [0.85, 1.25, 0.85]})
  }
  // four pale freckles on the back of the pebble head
  for (const [x, y, r] of [[-0.048, 0.235, 0.012], [0.008, 0.255, 0.009], [0.044, 0.215, 0.011], [-0.012, 0.195, 0.008]])
    put(s, M, WHITE, ball(r, 1), {at: [x, y, -Math.sqrt(Math.max(0.002, 0.023 - x * x)) * 0.92], size: [1, 1, 0.45]})

  // one very large glossy eye with a dark blue iris, turning slowly in tick
  const e = [0, 0.204, 0.092],
    re = 0.09
  put(s, M, SKIN, ring(re * 0.99, 0.017, {n: 20, m: 6}), {at: [e[0], e[1], e[2] + 0.018]})
  put(s, M, EYE, ball(re, 2), {at: e})
  const world = new T.Vector3(...e).applyMatrix4(M)
  s.part('eye', world.toArray())
  const Q = frame([0, 0, 0], 38).scale(new T.Vector3(1.07, 1.07, 1.07)),
    look = (material, g, o) => put(s, Q, material, g, {into: 'eye', ...o})
  look(IRIS, turned([[0.05, 0.075], [0.042, 0.086], [0.03, 0.093], [0.015, 0.097], [0, 0.098]], 18), {turn: AXIS})
  look(PUPIL, ball(0.023, 1), {at: [0, 0, 0.092], size: [1.05, 1.05, 0.42]})
  // heavy drooping upper lid: curious and a bit shy
  const cap = [[1.0, 0.28], [0.96, 0.45], [0.84, 0.64], [0.64, 0.81], [0.38, 0.94], [0, 1.0]].map(([r, y]) => [r * re * 1.1, y * re * 1.1])
  const L = frame(e, 0, 10).premultiply(M)
  put(s, L, SKIN, turned(cap, 20))
  put(s, L, SKIN, ring(re * 1.1, 0.012, {n: 20, m: 6}), {turn: AXIS, at: [0, re * 0.31, 0]})

  // eight small chubby fingers over the rim (4 on each side, no arms or legs)
  for (const a of [-44, 44]) {
    const rad = ((a + 38) * PI) / 180,
      H = frame([-2.63 + 0.205 * Math.sin(rad), 1.494, -3.38 + 0.205 * Math.cos(rad)], (rad * 180) / PI)
    put(s, H, SKIN, ball(0.034, 1), {at: [0, -0.002, -0.014], size: [1.35, 0.55, 0.85]})
    for (const i of [-1.5, -0.5, 0.5, 1.5]) {
      const x = i * 0.0235,
        short = Math.abs(i) > 1 ? 0.86 : 1
      put(s, H, SKIN, tube([[x, 0.004, -0.004], [x * 1.04, 0.012, 0.028 * short], [x * 1.06, -0.008, 0.048 * short], [x * 1.06, -0.028, 0.05 * short]], 0.0125, {n: 6, steps: 4}))
      put(s, H, SKIN, ball(0.0135, 1), {at: [x * 1.06, -0.029, 0.05 * short]})
    }
  }
}

/** A round seam: a tube along fn(0..1), closed. */
const seam = (fn, r, n = 36) => tube(Array.from({length: n}, (_, i) => fn(i / n)), r, {n: 5, closed: true, steps: n})

function pebble(s) {
  const M = frame([-3.04, 0.616, -2.99], -14, -10, 4).scale(new T.Vector3(1.04, 1.04, 1.04))
  const P = (u, v) => {
    const a = u * TAU,
      t = (v - 0.5) * PI,
      c = Math.cos(t) ** 0.8,
      fold = -0.0035 * Math.cos(a * 11) * (1 - Math.abs(Math.sin(t))) * c,
      rawY = Math.sign(t) * Math.abs(Math.sin(t)) ** 0.9 * (t > 0 ? 0.135 : 0.105),
      y = Math.max(-0.095, rawY), // flat belly where it rests on the deck
      dent = t > 0.45 ? 0.044 * Math.exp(-((c * Math.cos(a) - 0.1) ** 2 + (c * Math.sin(a) - 0.1) ** 2) * 8.5) : 0
    return [(0.18 + fold) * c * Math.cos(a), y - dent, -(0.145 + fold) * c * Math.sin(a)]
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
      return q.addScaledVector(nrm, 0.007 * (1 - k * k) - 0.011 * k * k + 0.002).toArray()
    })
    put(s, M, CREAM, g)
  }
  put(s, M, CREAM, ring(0.03, 0.008, {n: 14, m: 6, arc: PI}), {at: [-0.172, 0.02, 0], turn: [0, 0, PI / 2]})
}

/** Quilted orange drop cushion (replaces starfish): 0.38 wide, 0.46 long, 0.19 thick, tipped 20° right, sat-on dent & 2 ripple arcs. */
function star(s) {
  const M = frame([-2.06, 0.62, -2.97], 10, -38, -6)
  const rot = (-20 * PI) / 180,
    [cr, sr] = [Math.cos(rot), Math.sin(rot)]
  const outline = a => {
    const ox = 0.26 * Math.sin(a) * Math.pow(Math.abs(Math.sin(a / 2)), 1.2),
      oy = 0.23 * Math.cos(a)
    return [ox * cr - oy * sr, ox * sr + oy * cr]
  }
  const P = (u, v) => {
    // Reversed u ensures outward-facing normals for blob() when mapping ry -> -z
    const a = (1 - u) * TAU,
      t = (v - 0.5) * PI,
      c = Math.cos(t) ** 0.72,
      [rx, ry] = outline(a),
      px = rx * c,
      py = ry * c,
      // sat-on dent in the middle of the front belly + small fabric folds toward the perimeter seam
      dent = t > 0 ? 0.034 * Math.exp(-((px / 0.095) ** 2 + ((py + 0.04) / 0.095) ** 2)) : 0,
      fold = -0.0045 * Math.cos(a * 10 + 0.5) * Math.sin(Math.abs(t)) * c,
      rawThick = Math.sign(t) * Math.abs(Math.sin(t)) ** 0.85 * (t > 0 ? 0.105 : 0.085),
      thick = rawThick - dent + (t > 0 ? fold : -fold * 0.5),
      // flatten slightly where the broad lower belly meets the deck
      pz = Math.min(0.205, -py)
    return [px, thick, pz]
  }
  put(s, M, ORANGE, blob(32, 12, P))
  // 1 cm perimeter piping seam around the edge
  put(s, M, ORANGE, seam(u => P(u, 0.5).map((v, i) => (i === 1 ? v : v * 1.012)), 0.0055, 34))
  // two stitched ripple arcs sewn across the lower belly
  for (const [rArc, yOff] of [[0.11, -0.055], [0.155, -0.07]]) {
    const pts = []
    for (let i = 0; i <= 10; i++) {
      const ang = -0.82 + (i / 10) * 1.64,
        lx = rArc * Math.sin(ang),
        ly = yOff - rArc * 0.42 * Math.cos(ang),
        // project onto front pillow surface
        rad2 = (lx / 0.18) ** 2 + ((ly + 0.03) / 0.18) ** 2,
        surfY = Math.sqrt(Math.max(0.04, 1 - rad2 * 0.78)) * 0.102 - 0.034 * Math.exp(-((lx / 0.095) ** 2 + ((ly + 0.04) / 0.095) ** 2))
      pts.push([lx, surfY + 0.003, -ly])
    }
    put(s, M, ORANGE, tube(pts, 0.004, {n: 5, steps: 10}))
  }
}

/** Plump ruby cloth bolster rolled into one breaking-wave curl (replaces crab): flat left lip, 5 cm eye + cream button, cream piping. */
function redFellow(s) {
  const M = frame([-1.73, 0.5, -3.17], 232)
  // Wave spine in local (x, y) and half-thickness along normal: flat lip on left -> thick deck pad -> rises right -> curls left
  const ctrl = [
    [-0.19, 0.022, 0.022], // flat left lip so nobody sees a snail
    [-0.125, 0.048, 0.048],
    [-0.03, 0.058, 0.059], // fat 12 cm deck pad
    [0.085, 0.068, 0.058],
    [0.145, 0.135, 0.053], // rising on the right
    [0.125, 0.222, 0.048], // cresting up
    [0.035, 0.254, 0.044], // rolling over to the left
    [-0.05, 0.222, 0.035],
    [-0.056, 0.16, 0.025], // tucked breaking-wave tip
  ]
  const curve = new T.CatmullRomCurve3(ctrl.map(([x, y]) => new T.Vector3(x, y, 0)))
  const halfT = u => {
    const f = u * (ctrl.length - 1),
      i = Math.min(ctrl.length - 2, Math.floor(f)),
      t = f - i
    return ctrl[i][2] * (1 - t) + ctrl[i + 1][2] * t
  }
  const N = 34,
    depth = 0.122, // ~0.26 m deep with cloth bulge
    samples = Array.from({length: N + 1}, (_, i) => {
      const u = i / N,
        pt = curve.getPoint(u),
        tan = curve.getTangent(u).normalize(),
        // outward normal in XY plane (pointing down along the deck pad, outward around the right/top curve)
        nrm = new T.Vector3(tan.y, -tan.x, 0).normalize()
      return {u, pt, nrm, h: halfT(u)}
    })

  // Build watertight bolster cloth surface: u along spine, v around cross-section (0..1)
  const cross = (i, v) => {
    const {u, pt, nrm, h} = samples[i],
      a = v * TAU,
      [ca, sa] = [Math.cos(a), Math.sin(a)],
      // squircle cross-section for a plump quilted pad with defined side edges
      zN = Math.sign(ca) * Math.abs(ca) ** 0.72,
      nN = Math.sign(sa) * Math.abs(sa) ** 0.78,
      // subtle cloth folds radiating to the side seams + soft sat-on dent at top crest
      fold = -0.004 * Math.sin(u * 12 * PI) * (1 - zN * zN),
      crestDent = u > 0.55 && u < 0.85 && nN > 0.2 ? -0.01 * Math.exp(-(((u - 0.7) / 0.1) ** 2)) * (1 - zN * zN) : 0,
      z = zN * (depth + 0.008 * (1 - nN * nN)),
      off = nN * (h + fold + crestDent),
      x = pt.x + nrm.x * off,
      y = Math.max(0.002, pt.y + nrm.y * off) // flat resting belly on the deck
    return [x, y, z]
  }
  const pos = [],
    V = 16
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < V; j++) {
      const nj = (j + 1) % V,
        [a, b, c, d] = [cross(i, j / V), cross(i + 1, j / V), cross(i + 1, nj / V), cross(i, nj / V)]
      pos.push(...a, ...c, ...b, ...a, ...d, ...c)
    }
  }
  // close both ends (left lip and curled tip)
  for (const end of [0, N]) {
    const c = [samples[end].pt.x, Math.max(0.008, samples[end].pt.y), 0]
    for (let j = 0; j < V; j++) {
      const nj = (j + 1) % V,
        [p0, p1] = [cross(end, j / V), cross(end, nj / V)]
      if (end === 0) pos.push(...c, ...p0, ...p1)
      else pos.push(...c, ...p1, ...p0)
    }
  }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.computeVertexNormals()
  put(s, M, RUBY, geo)

  // Cream piping (0.008 radius) along both front and back side edges of the rolled wave pad
  for (const side of [-1, 1]) {
    const zEdge = side * (depth + 0.002),
      edge = []
    for (let i = 0; i <= N; i++) {
      const {pt, nrm, h} = samples[i]
      edge.push([pt.x + nrm.x * h, Math.max(0.006, pt.y + nrm.y * h), zEdge])
    }
    for (let i = N; i >= 0; i--) {
      const {pt, nrm, h} = samples[i]
      edge.push([pt.x - nrm.x * h, Math.max(0.006, pt.y - nrm.y * h), zEdge])
    }
    put(s, M, CREAM, tube(edge, 0.0075, {n: 5, closed: true, steps: edge.length}))
  }

  // One sewn cream button, 5 cm wide (radius 0.025), nestled visibly in the 5 cm wave-curl eye
  put(s, M, CREAM, ball(0.026, 2), {at: [0.018, 0.158, depth * 0.92], size: [1, 1, 0.55]})
  put(s, M, CREAM, ball(0.026, 2), {at: [0.018, 0.158, -depth * 0.92], size: [1, 1, 0.55]})
}

export function cushions(s) {
  pebble(s)
  star(s)
  redFellow(s)
}
