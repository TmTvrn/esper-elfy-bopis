// What stands on the roof of the wall shelf and hangs on the wall above it: the stacking-cup tower, the spiral sign, two glass floats
// in nets, two pots with hollow arms, and the chain of brass rings behind them all. Far from the guest, so big cut edges and no fine work.
import {T, V, turned, slab, tube, ring, ball, block, warp, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {plip} from '../plip.mjs'
import {LOOK} from './looks.mjs'

const ROOF = 2.095,
  Z = -11.31
const CORAL = {a: '#e8743f', b: '#8f4228', c: '#f4d6b8', k: [0.6], rough: 0.16, wear: 0.22},
  RED = {a: '#d8472f', b: '#80281c', c: '#f2ccb0', k: [0.6], rough: 0.16, wear: 0.22},
  TEAL = {a: '#52c4bc', b: '#24808a', c: '#d8f4ec', k: [0.6], rough: 0.16, wear: 0.2},
  ARM = {a: '#f4705c', smooth: 40, wear: 0, scale: 0.45}, // shares mesh with the coral Plip
  // matches the coral Plip's worn lighter-peach mesh (0 extra meshes!)
  ARM_EDGE = {a: '#' + new T.Color('#f4705c').lerp(new T.Color('#fff6dc'), 0.25).getHexString(), smooth: 40, wear: 0, scale: 0.45, rough: 0.8, coat: 0},
  BEAD_GLASS = {a: '#e8faff', b: '#84c8dc', k: [0.24], smooth: 60}

function tower(s) {
  const x = -1.35,
    put = (material, look, profile, n = 18) => s.add(material, turned(profile, n), {at: [x, 0, Z - 0.02], size: [1, 1, 0.44], ...look})
  // glazed clay rings with thicker, softer rounded edges
  put('ceramic', CORAL, [[0, ROOF], [0.54, ROOF], [0.6, 2.125], [0.62, 2.18], [0.605, 2.24], [0.55, 2.278], [0, 2.28]])
  put('ceramic', TEAL, [[0, 2.27], [0.38, 2.275], [0.43, 2.31], [0.4, 2.345], [0.49, 2.42], [0.525, 2.52], [0.51, 2.61], [0.44, 2.71], [0.37, 2.75], [0.31, 2.755], [0.31, 2.785], [0, 2.785]])
  put('ceramic', CORAL, [[0, 2.78], [0.49, 2.78], [0.56, 2.815], [0.58, 2.868], [0.565, 2.92], [0.51, 2.955], [0, 2.955]])
  put('ceramic', RED, [[0, 2.945], [0.33, 2.95], [0.38, 2.99], [0.35, 3.025], [0.395, 3.075], [0.395, 3.18], [0.35, 3.235], [0.375, 3.26], [0.29, 3.27], [0.29, 3.3], [0, 3.3]])
  put('ceramic', CORAL, [[0, 3.295], [0.39, 3.295], [0.455, 3.33], [0.468, 3.375], [0.45, 3.42], [0.4, 3.448], [0, 3.448]])
  put('ceramic', TEAL, [[0, 3.435], [0.23, 3.44], [0.275, 3.475], [0.25, 3.505], [0.28, 3.54], [0.28, 3.615], [0.23, 3.66], [0, 3.66]], 14)
  // small glaze chips here and there showing pale clay underneath
  for (const [dx, y, r] of [[0.28, 2.22, 0.032], [-0.24, 2.88, 0.028], [0.16, 3.38, 0.024]]) {
    s.add('wood', block(r, r * 0.65, 0.016, 0.004), {at: [x + dx, y, Z - 0.02 + 0.23], turn: [0, 0, 0.25], ...LOOK.woodPale})
  }
  // the maker's mark on the big cup: one drop
  s.add('vinyl', slab([[0, 0.12], [0.035, 0.05], [0.068, -0.015], [0.052, -0.065], [0, -0.09], [-0.052, -0.065], [-0.068, -0.015], [-0.035, 0.05]], 0.03, 0.01), {at: [x, 2.52, Z - 0.02 + 0.22 - 0.012], ...LOOK.pale})
  // the tip is not a tip
  plip(s, [x, 3.655, Z - 0.02], {high: 0.36, color: ARM.a})
}

function sign(s) {
  const c = [0.29, 2.74, Z],
    face = [PI / 2, 0, 0]
  // two-tone inlaid wood backing (warm dark wood disc) inside a riveted brass ring
  s.add('wood', turned([[0, 0], [0.6, 0], [0.62, 0.03], [0.6, 0.062], [0, 0.066]], 28), {at: [c[0], c[1], Z - 0.07], turn: face, ...LOOK.woodDark})
  // brass ring with two cut edges and 12 rivets
  s.add('brass', turned([[0.66, 0], [0.66, 0.074], [0.635, 0.104], [0.545, 0.104], [0.52, 0.074], [0.52, 0]], 28), {at: [c[0], c[1], Z - 0.05], turn: face, ...LOOK.brass})
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU
    s.add('brass', turned([[0.025, 0], [0.02, 0.016], [0, 0.024]], 8), {at: [c[0] + 0.59 * Math.cos(a), c[1] + 0.59 * Math.sin(a), Z + 0.054], turn: face, ...LOOK.brass})
  }
  // pale inlaid wood spiral rising cleanly from the dark wood disc
  const out = [],
    back = []
  for (let i = 0; i <= 56; i++) {
    const t = i / 56,
      a = 0.6 * PI - t * 2 * TAU,
      r = 0.03 + 0.48 * t,
      w = 0.02 + 0.074 * t,
      wide = Math.min(0.55, r + w), // the outer end runs in under the rim
      near = Math.max(0.004, r - w)
    out.push([wide * Math.cos(a), wide * Math.sin(a)])
    back.push([near * Math.cos(a), near * Math.sin(a)])
  }
  s.add('wood', slab([...out, ...back.reverse()], 0.052, 0.014), {at: [c[0], c[1], Z - 0.014], ...LOOK.woodPale})
  // its cradle: a foot plank, two chocks cut to the curve, and a strap back to the wall
  s.add('wood', block(1.06, 0.035, 0.3, 0.01), {at: [c[0], ROOF + 0.012, Z - 0.03], ...LOOK.woodDark})
  for (const e of [-1, 1]) {
    const arc = [-84, -72, -60, -48].map(d => [e * 0.668 * Math.cos((d * PI) / 180), 0.668 * Math.sin((d * PI) / 180)])
    const chock = [...arc, [e * 0.52, -0.5], [e * 0.54, ROOF + 0.02 - c[1]], [e * 0.07, ROOF + 0.02 - c[1]]]
    s.add('wood', slab(e > 0 ? chock : chock.reverse(), 0.24, 0.014), {at: [c[0], c[1], Z - 0.14], ...LOOK.woodDark})
  }
  s.add('brass', tube([[c[0], 3.38, Z - 0.05], [c[0], 3.44, -11.45], [c[0], 3.46, -11.55]], 0.02, {n: 6}), LOOK.brass)
}

function float(s, x, y, glass) {
  const Z = -11.13, // forward of the other things, so the ball clears the wall
    R = 0.38,
    c = [x, y, Z],
    on = (up, around, r = R + 0.012) => [x + r * Math.sin(up) * Math.sin(around), y + r * Math.cos(up), Z + r * Math.sin(up) * Math.cos(around)]
  s.add('glass', ball(R - 0.004, 3), {at: c, smooth: 60, a: glass, b: '#1c6c80', k: [0.85]})
  // seven cords each way; they cross on six rows, with a knot at every crossing
  const first = 0.17 * PI,
    row = 0.14 * PI,
    twist = PI / 7 / row
  for (let j = 0; j < 7; j++)
    for (const way of [-1, 1]) {
      const line = Array.from({length: 12}, (_, i) => {
        const up = first + (i / 11) * 5.7 * row
        return on(up, (j / 7) * TAU + way * (up - first) * twist)
      })
      s.add('rope', tube(line, 0.013, {n: 4, steps: 11, straight: true}), LOOK.rope)
    }
  for (let n = 0; n < 6; n++)
    for (let j = 0; j < 7; j++) s.add('rope', new T.OctahedronGeometry(0.027), {at: on(first + n * row, (j / 7) * TAU + (n * PI) / 7, R + 0.016), ...LOOK.rope})
  s.add('rope', tube(Array.from({length: 14}, (_, i) => on(first, (i / 14) * TAU)), 0.019, {n: 5, steps: 21, closed: true}), LOOK.rope)
  s.add('rope', ball(0.045, 1), {at: on(PI, 0, R + 0.02), ...LOOK.rope})
  // two ropes from the collar, drawn together and up to the hook
  const top = 3.79,
    half = R * Math.sin(first),
    neck = y + R * Math.cos(first)
  for (const e of [-1, 1])
    s.add('rope', tube([[x + e * half, neck, Z], [x + e * half * 0.45, y + R + 0.07, Z], [x + e * 0.018, y + R + 0.15, Z], [x + e * 0.018, top, Z]], 0.017, {n: 5, straight: true}), LOOK.rope)
  s.add('rope', tube([[x, y + R + 0.14, Z], [x, y + R + 0.2, Z]], 0.045, {n: 6, straight: true}), LOOK.rope)
  s.add('brass', tube([[x, top + 0.07, -11.55], [x, top + 0.08, -11.26], [x, top + 0.04, Z + 0.04], [x, top - 0.02, Z + 0.04], [x, top - 0.03, Z]], 0.016, {n: 6}), LOOK.brass)
  s.add('brass', turned([[0.07, 0], [0.06, 0.015], [0.03, 0.025], [0, 0.027]], 10), {at: [x, top + 0.07, -11.55], turn: [PI / 2, 0, 0], ...LOOK.brass})
}

/** One stalk of tide fern: a thin flat ribbon (5-6 cm wide, <= 1 cm thick) twisting like a streamer with lighter edges and a 3 cm clear glass tip bead. */
function stalk(s, a, m, b, spin = 1) {
  const path = new T.CatmullRomCurve3([V(a), V(m), V(b)]),
    N = 14,
    rows = [],
    edgeL = [],
    edgeR = []
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      p = path.getPoint(t),
      up = path.getTangent(t).normalize(),
      // twist ~250 deg along the length so front, thin edge, and back show clearly in turn
      ang = 0.25 + spin * t * 1.4 * PI,
      ref = V(Math.cos(ang), 0, Math.sin(ang)),
      side = ref.clone().addScaledVector(up, -ref.dot(up)).normalize(),
      flat = side.clone().cross(up).normalize(),
      // 5–6 cm total width (halfW 0.026–0.030), <= 1 cm thick (halfT 0.0045)
      halfW = 0.028 * (0.85 + 0.22 * Math.sin(PI * t)) * (1 - 0.18 * t),
      halfT = 0.0042
    rows.push([[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([u, v]) => p.clone().addScaledVector(side, u * halfW).addScaledVector(flat, v * halfT)))
    edgeL.push(p.clone().addScaledVector(side, -halfW).toArray())
    edgeR.push(p.clone().addScaledVector(side, halfW).toArray())
  }
  const pos = []
  for (let i = 0; i < N; i++)
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4
      for (const q of [rows[i][k], rows[i + 1][n], rows[i][n], rows[i][k], rows[i + 1][k], rows[i + 1][n]]) pos.push(q.x, q.y, q.z)
    }
  s.add('vinyl', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {...ARM})
  // lighter edges along both sides of the twisting ribbon
  for (const edge of [edgeL, edgeR]) s.add('vinyl', tube(edge, 0.0048, {n: 4, straight: true}), {...ARM_EDGE})
  // clear 3 cm glass bead (radius 0.015 m) perched on the tip
  const tip = path.getPoint(1).addScaledVector(path.getTangent(1).normalize(), 0.018)
  s.add('glass', ball(0.016, 1), {at: tip.toArray(), ...BEAD_GLASS})
}

/** A squat jar of bath salts with a knobbed lid. */
function jar(s, x, z, k) {
  const put = (material, look, profile) => s.add(material, turned(profile.map(([r, y]) => [r * k, y * k]), 12), {at: [x, ROOF, z], ...look})
  put('ceramic', TEAL, [[0, 0], [0.13, 0], [0.17, 0.04], [0.175, 0.15], [0.14, 0.2], [0, 0.2]])
  put('ceramic', CORAL, [[0, 0.195], [0.155, 0.2], [0.16, 0.235], [0.11, 0.27], [0, 0.275]])
  put('brass', LOOK.brass, [[0.025, 0.27], [0.05, 0.305], [0.035, 0.34], [0, 0.35]])
}

function pots(s) {
  const pot = (x, z, profile, look) => {
    s.add('ceramic', turned(profile, 16), {at: [x, 0, z], size: [1, 1, 0.55], ...look})
  }
  pot(-3.8, Z - 0.03, [[0, ROOF], [0.2, ROOF], [0.23, 2.125], [0.21, 2.14], [0.29, 2.18], [0.305, 2.24], [0.285, 2.252], [0.305, 2.265], [0.27, 2.34], [0.3, 2.365], [0.285, 2.39], [0.23, 2.39], [0.21, 2.36], [0, 2.36]], TEAL)
  pot(3.25, Z - 0.02, [[0, ROOF], [0.25, ROOF], [0.29, 2.135], [0.26, 2.165], [0.37, 2.23], [0.415, 2.33], [0.39, 2.35], [0.415, 2.375], [0.4, 2.47], [0.33, 2.54], [0.365, 2.57], [0.35, 2.6], [0.29, 2.6], [0.27, 2.565], [0, 2.565]], LOOK.field)
  const fern = (x, z, list) => list.forEach(([foot, y, mx, my, tx, ty, spin, dz = 0]) => stalk(s, [x + foot, y, z], [x + mx, my, z + dz], [x + tx, ty, z + dz * 1.4], spin))
  // four twisting ribbon stalks in the left pot, five in the right pot
  fern(-3.8, Z - 0.03, [[0, 2.33, 0.05, 2.75, -0.02, 3.17, 1], [-0.08, 2.33, -0.27, 2.6, -0.33, 2.94, -1, 0.05], [0.08, 2.33, 0.28, 2.62, 0.33, 3.0, 1, 0.05], [-0.04, 2.33, -0.13, 2.5, -0.2, 2.68, -1, 0.12]])
  fern(3.25, Z - 0.02, [[0, 2.55, -0.06, 3.02, 0.02, 3.52, 1], [-0.1, 2.55, -0.37, 2.86, -0.47, 3.24, -1, 0.05], [0.1, 2.55, 0.35, 2.9, 0.46, 3.32, 1, 0.05], [-0.06, 2.55, -0.18, 2.78, -0.28, 2.98, -1, 0.13], [0.06, 2.55, 0.2, 2.74, 0.27, 2.92, 1, 0.13]])
}

// middle and radius of each hoop of the chain, left to right
const HOOPS = [[-3.58, 3.18, 0.65], [-2.64, 3.57, 0.75], [-1.62, 3.3, 0.47], [-0.86, 3.03, 0.46], [-0.05, 3.07, 0.65], [0.8, 3.05, 0.55], [1.57, 3.26, 0.56], [2.44, 3.42, 0.61], [3.15, 3.57, 0.53]]
function chain(s) {
  // where neighbors cross, one hoop steps forward and the other back, the other way round at the second crossing
  const bumps = HOOPS.map(() => [])
  for (let i = 0; i < HOOPS.length - 1; i++) {
    const [ax, ay, ar] = HOOPS[i],
      [bx, by, br] = HOOPS[i + 1],
      d = Math.hypot(bx - ax, by - ay),
      u = (d * d + ar * ar - br * br) / (2 * d),
      h = Math.sqrt(Math.max(0, ar * ar - u * u))
    for (const side of [-1, 1]) {
      const px = ax + ((bx - ax) * u - side * (by - ay) * h) / d,
        py = ay + ((by - ay) * u + side * (bx - ax) * h) / d
      bumps[i].push([Math.atan2(py - ay, px - ax), side])
      bumps[i + 1].push([Math.atan2(py - by, px - bx), -side])
    }
  }
  HOOPS.forEach(([x, y, r], i) => {
    const g = warp(ring(r, 0.036, {n: 48, m: 6}), (px, py, pz) => {
      const a = Math.atan2(py, px)
      let dz = 0
      for (const [at, way] of bumps[i]) dz += way * 0.038 * Math.exp(-((Math.atan2(Math.sin(a - at), Math.cos(a - at)) / 0.17) ** 2))
      return [px, py, pz + dz]
    })
    s.add('brass', g, {at: [x, y, -11.5], smooth: 50, ...LOOK.brass})
  })
  for (const i of [0, 1, 4, 6, 8]) {
    const [x, y, r] = HOOPS[i]
    s.add('brass', tube([[x, y + r - 0.02, -11.55], [x, y + r - 0.035, -11.47], [x, y + r + 0.03, -11.455]], 0.02, {n: 6}), LOOK.brass)
    s.add('brass', turned([[0.05, 0], [0.04, 0.012], [0, 0.018]], 8), {at: [x, y + r - 0.02, -11.55], turn: [PI / 2, 0, 0], ...LOOK.brass})
  }
}

export function dress(s) {
  tower(s)
  sign(s)
  float(s, -2.42, 2.7, '#22b6d8')
  float(s, 1.78, 2.62, '#48ac62')
  pots(s)
  jar(s, -3.14, -11.22, 1.15)
  jar(s, -2.9, -11.14, 0.7)
  chain(s)
  // where the picture has ducks: two Plips who look down at whoever comes by
  plip(s, [2.5, ROOF, -11.22], {high: 0.34, turn: -0.35})
  plip(s, [2.78, ROOF, -11.14], {high: 0.2, turn: 0.45})
}
