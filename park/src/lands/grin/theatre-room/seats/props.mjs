// Supporting props for Grin Theatre seats (#218):
// - Seated alien crystal guest (blue-violet crystal head with prisms & interior stars, plum spikes,
//   dark red stand-up collar with gold edge, violet cloth coat with embroidered gold stars & center seam)
// - Velvet barrel table with gold hoops + softly glowing 5-finger golden hand
// - Fringed velvet stool + 3-lens opera glasses for three-eyed guests
import {T, block, turned, tube, ring, ball, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, VELVET, VIOLET} from '../looks.mjs'

const CRYSTAL_HEAD = {a: '#5a6cd0', b: '#1a1650', c: '#a9c4ff', k: [0.8, 1, 1], rough: 0.08, wear: 0}
const CRYSTAL_EDGE = {a: '#c4d6ff', b: '#7f9cf0', c: '#e6eeff', k: [0.8, 1, 1], rough: 0.2, wear: 0}
const PLUM_SPIKE = {a: '#a8487e', b: '#571b48', c: '#d88ab4', wear: 0.15}
const COAT_VIOLET = {a: '#625d94', b: '#302c50', c: '#a09cc8', k: [240, 0.2], wear: 0.22}
const HAND_GLOW = {a: '#ffba44', c: '#fff0b8', k: [1.15]}
const GOLD_CORD = {a: '#e2a846', b: '#6b4214', c: '#f6d27a'}

/** Convert any BufferGeometry to flat-shaded non-indexed facets so each crystal plane is one crisp tone. */
function flatFacets(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone()
  g.computeVertexNormals()
  return g
}

/** Build thin bright edge bevel strips along sharp facet edges of a crystal geometry (in local space). */
function makeEdgeBevels(geo, radius = 0.0042, angleDeg = 20) {
  const eg = new T.EdgesGeometry(geo, angleDeg)
  const arr = eg.attributes.position.array
  const pos = [], uv = []
  const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3()
  const u = new T.Vector3(), v = new T.Vector3(), ref = new T.Vector3()
  const pushTri = (p0, p1, p2) => {
    pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z)
    uv.push(0, 0, 1, 0, 0.5, 1)
  }
  const c0 = new T.Vector3(), c1 = new T.Vector3(), c2 = new T.Vector3(), c3 = new T.Vector3()
  const d0 = new T.Vector3(), d1 = new T.Vector3(), d2 = new T.Vector3(), d3 = new T.Vector3()
  for (let i = 0; i < arr.length; i += 6) {
    a.set(arr[i], arr[i + 1], arr[i + 2])
    b.set(arr[i + 3], arr[i + 4], arr[i + 5])
    d.subVectors(b, a)
    if (d.lengthSq() < 1e-6) continue
    d.normalize()
    ref.set(Math.abs(d.y) < 0.9 ? 0 : 1, Math.abs(d.y) < 0.9 ? 1 : 0, 0)
    u.crossVectors(d, ref).normalize().multiplyScalar(radius)
    v.crossVectors(d, u).normalize().multiplyScalar(radius)
    c0.copy(a).add(u)
    c1.copy(a).add(v)
    c2.copy(a).sub(u)
    c3.copy(a).sub(v)
    d0.copy(b).add(u)
    d1.copy(b).add(v)
    d2.copy(b).sub(u)
    d3.copy(b).sub(v)
    const A = [c0, c1, c2, c3], B = [d0, d1, d2, d3]
    for (let k = 0; k < 4; k++) {
      const kn = (k + 1) % 4
      pushTri(A[k], B[k], B[kn])
      pushTri(A[k], B[kn], A[kn])
    }
  }
  const out = new T.BufferGeometry()
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  out.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  out.computeVertexNormals()
  return out
}

/** Build a pointed hexagonal crystal prism with flat facets. */
function crystalPrism(r, h, tipH) {
  return flatFacets(
    turned(
      [
        [0.0, 0.0],
        [r * 0.92, 0.0],
        [r, h * 0.55],
        [r * 0.86, h],
        [0.0, h + tipH],
      ],
      6,
    ),
  )
}

/** One angular block of crystal, broad above the neck: seven uneven sides, no two facets alike. */
function makeCrystalCranium(r) {
  const g = turned([[0, -0.95], [0.6, -0.9], [1, -0.2], [0.94, 0.28], [0.5, 0.86], [0, 0.98]].map(([x, y]) => [x * r, y * r]), 7),
    p = g.attributes.position,
    odd = (x, y, z, n) => Math.sin(Math.round((x / r) * 50) * 12.99 + Math.round((y / r) * 50) * 78.23 + Math.round((z / r) * 50) * 37.7 + n * 4.1)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    p.setXYZ(i, x * (1 + 0.12 * odd(x, y, z, 1)), y * 0.86 + r * 0.13 * odd(x, y, z, 2), z * (0.95 + 0.12 * odd(x, y, z, 3)))
  }
  return flatFacets(g)
}

/** Build a softly rounded, sloping-shoulder woven cloth coat with vertical back drape folds. */
function makeSlopingCoatGeo(scale) {
  const segU = 28, segV = 14
  const nu = segU + 1, nv = segV + 1
  const verts = [], uvs = []
  // Profile from hem (-0.74) up through waist & sloping rounded shoulders to neck (0.16)
  const prof = [
    [-0.74, 0.34, 0.22],
    [-0.54, 0.33, 0.215],
    [-0.32, 0.31, 0.21],
    [-0.12, 0.30, 0.205],
    [-0.01, 0.285, 0.195], // gentle rounded upper back
    [0.06, 0.235, 0.175],  // smooth sloping shoulders (zero square corner!)
    [0.12, 0.165, 0.145],
    [0.16, 0.125, 0.12],
  ]
  const sampleProf = t => {
    const f = t * (prof.length - 1)
    const i0 = Math.min(prof.length - 2, Math.floor(f))
    const a = f - i0
    const p0 = prof[i0], p1 = prof[i0 + 1]
    return [p0[0] + (p1[0] - p0[0]) * a, p0[1] + (p1[1] - p0[1]) * a, p0[2] + (p1[2] - p0[2]) * a]
  }
  for (let iv = 0; iv < nv; iv++) {
    const v = iv / segV
    const [y, rx, rz] = sampleProf(v)
    // Vertical drape folds strongest across the back (+z) and below the shoulders
    const foldEnv = Math.sin(Math.max(0, Math.min(1, v * 1.15)) * PI) * (1 - v * 0.45)
    for (let iu = 0; iu < nu; iu++) {
      const u = iu / segU
      const ang = u * TAU
      const backMask = Math.max(0, Math.cos(ang)) // +z is back toward camera (ang = 0)
      const fold = (0.016 * Math.sin(ang * 5.0) + 0.009 * Math.cos(ang * 9.0)) * foldEnv * backMask
      const x = Math.sin(ang) * (rx + fold * 0.5) * scale
      const z = Math.cos(ang) * (rz + fold) * scale
      verts.push(x, y * scale, z)
      uvs.push(u, v)
    }
  }
  const pos = [], uv = []
  const pt = i => [verts[i * 3], verts[i * 3 + 1], verts[i * 3 + 2]]
  const ut = i => [uvs[i * 2], uvs[i * 2 + 1]]
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const i00 = iv * nu + iu, i10 = i00 + 1, i01 = i00 + nu, i11 = i01 + 1
      const p00 = pt(i00), p10 = pt(i10), p01 = pt(i01), p11 = pt(i11)
      const u00 = ut(i00), u10 = ut(i10), u01 = ut(i01), u11 = ut(i11)
      pos.push(...p00, ...p10, ...p11, ...p00, ...p11, ...p01)
      uv.push(...u00, ...u10, ...u11, ...u00, ...u11, ...u01)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

/** Add one small embroidered 6-pointed gold star motif flush on the coat back. */
function addEmbroideredStar(s, at, turn = [0, 0, 0], size = 0.032) {
  for (let i = 0; i < 3; i++) {
    s.add('brass', block(size * 2, 0.0055, 0.0055, 0.001), {
      at,
      turn: [turn[0], turn[1], turn[2] + (i * PI) / 3],
      ...DARK_GOLD,
    })
  }
}

/**
 * Add one seated blue-crystal theatre guest seen from behind.
 * shouldersAt: [x, y, z] (e.g. [0.96, 1.18, -2.6]), tipY: ~2.02.
 */
export function addCrystalGuest(s, {shouldersAt, tipY = 2.02, turnY = 0, scale = 1, seed = 0}) {
  const [sx, sy, sz] = shouldersAt
  const c = Math.cos(turnY), sn = Math.sin(turnY)
  const W = (lx, ly, lz) => [sx + (lx * c + lz * sn) * scale, sy + ly * scale, sz + (-lx * sn + lz * c) * scale]

  // 1. Sloping-shoulder woven dusty blue-violet cloth coat with back folds & center seam
  s.add('cloth', makeSlopingCoatGeo(scale), {at: [sx, sy, sz], turn: [0, turnY, 0], smooth: 80, ...COAT_VIOLET})

  // Gently draped sleeves continuing smoothly off the sloping shoulders (no square shoulder balls!)
  for (const side of [-1, 1]) {
    s.add(
      'cloth',
      tube(
        [W(side * 0.22, 0.01, -0.02), W(side * 0.30, -0.18, 0.01), W(side * 0.32, -0.44, 0.07), W(side * 0.28, -0.64, 0.15)],
        0.078 * scale,
        {n: 9, steps: 8},
      ),
      {smooth: 80, ...COAT_VIOLET},
    )
  }

  // Crisp center vertical back seam
  s.add(
    'cloth',
    tube([W(0, 0.11, 0.16), W(0, -0.14, 0.21), W(0, -0.46, 0.22)], 0.009 * scale, {n: 5, steps: 6}),
    {smooth: 80, ...COAT_VIOLET},
  )

  // Delicate embroidered antique gold star motifs scattered across the draped coat back
  const starSpots = [
    [-0.13, -0.05, 0.205, 0.032],
    [0.13, -0.03, 0.205, 0.030],
    [-0.18, -0.22, 0.208, 0.029],
    [0.17, -0.24, 0.208, 0.031],
    [-0.07, -0.28, 0.215, 0.027],
    [0.08, -0.16, 0.212, 0.028],
    [-0.21, -0.04, 0.13, 0.025],
    [0.21, -0.04, 0.13, 0.025],
  ]
  for (let i = 0; i < starSpots.length; i++) {
    const [lx, ly, lz, st] = starSpots[i]
    addEmbroideredStar(s, W(lx, ly, lz), [0, turnY, 0.2 * i + seed], st * scale)
  }

  // 2. Narrow, snug folded dark-red velvet collar around the neck (replaces wide bowl)
  const collar = turned(
    [
      [0.125, 0.10],
      [0.155, 0.12],
      [0.175, 0.17],
      [0.185, 0.195],
      [0.172, 0.205],
      [0.150, 0.195],
      [0.130, 0.14],
    ],
    16,
  )
  collar.scale(1.04 * scale, scale, 0.92 * scale)
  s.add('velvet', collar, {at: [sx, sy, sz], turn: [0.05, turnY, 0], smooth: 60, ...VELVET})
  // Thin gold piping edge along the folded collar lip
  const collarRim = ring(0.178 * scale, 0.009 * scale, {n: 18, m: 6})
  collarRim.scale(1.04, 0.92, 1)
  s.add('brass', collarRim, {at: W(0, 0.20, -0.005), turn: [PI / 2 + 0.05, turnY, 0], smooth: 60, ...GOLD})

  // 3. Large (~25% bigger), irregular flat-faceted dark navy/violet crystal head with thin bright edge bevels
  const headBaseY = sy + 0.37 * scale
  const cranium = makeCrystalCranium(0.262 * scale)
  const craniumTurn = [0.06, turnY + 0.35 + seed, -0.06]
  s.add('crystal', cranium, {at: [sx, headBaseY, sz], turn: craniumTurn, smooth: 0, ...CRYSTAL_HEAD})
  s.add('crystal', makeEdgeBevels(cranium, 0.0026 * scale, 18), {
    at: [sx, headBaseY, sz],
    turn: craniumTurn,
    ...CRYSTAL_EDGE,
  })

  // One tall prominent spire growing out of the RIGHT half of the irregular crystal head block
  const spireStartY = sy + 0.34 * scale
  const totalSpireH = Math.max(0.46, (tipY - spireStartY) / scale)
  const spireGeo = crystalPrism(0.128 * scale, totalSpireH * 0.66 * scale, totalSpireH * 0.34 * scale)
  const spirePos = W(0.05, 0.34, 0.09)
  const spireTurn = [-0.04, turnY + 0.2, 0.06]
  s.add('crystal', spireGeo, {at: spirePos, turn: spireTurn, smooth: 0, ...CRYSTAL_HEAD})
  s.add('crystal', makeEdgeBevels(spireGeo, 0.0026 * scale, 18), {at: spirePos, turn: spireTurn, ...CRYSTAL_EDGE})

  // A slimmer, lower one leans against it
  const sideGeo = crystalPrism(0.085 * scale, totalSpireH * 0.52 * scale, totalSpireH * 0.24 * scale)
  const sidePos = W(0.165, 0.32, 0.1)
  const sideTurn = [0.02, turnY - 0.3, -0.1]
  s.add('crystal', sideGeo, {at: sidePos, turn: sideTurn, smooth: 0, ...CRYSTAL_HEAD})
  s.add('crystal', makeEdgeBevels(sideGeo, 0.0024 * scale, 18), {at: sidePos, turn: sideTurn, ...CRYSTAL_EDGE})

  // 4. Thin pointed plum crystal spikes fanning out at each side of the lower head
  for (const side of [-1, 1]) {
    for (const [angZ, len] of [
      [0.55, 0.17],
      [0.05, 0.2],
      [-0.45, 0.15],
    ]) {
      const sp = flatFacets(turned([[0, 0], [0.022 * scale, 0], [0.013 * scale, len * 0.5 * scale], [0, len * scale]], 5))
      s.add('enamel', sp, {
        at: W(side * 0.2, 0.36, 0.04),
        turn: [0, turnY, side * (-PI / 2 + angZ)],
        smooth: 0,
        ...PLUM_SPIKE,
      })
    }
  }

  // 5. What the stage sees of them: three wide eyes behind the facets, knees under the coat, hands in the lap and buckled boots
  for (const [ex, ey, er] of [[-0.105, 0.4, 0.04], [0.105, 0.4, 0.04], [0, 0.5, 0.03]]) {
    const p = W(ex, ey, ex ? -0.232 : -0.225)
    s.add('brass', ring(er * 1.3 * scale, 0.009 * scale, {n: 16, m: 5}), {at: p, turn: [0, turnY, 0], smooth: 60, ...GOLD})
    s.add('lamp', ball(er * scale, 2), {at: p, smooth: 80, a: '#8fe8ff', c: '#eafcff', k: [0.8]})
    s.add('enamel', ball(er * 0.42 * scale, 1), {at: W(ex, ey, ex ? -0.266 : -0.25), a: '#0c0a20', b: '#05040e'})
  }
  const knee = 0.62 - sy // the seat is 0.56 m over its step
  for (const side of [-1, 1]) {
    s.add('cloth', tube([W(side * 0.1, knee, 0), W(side * 0.13, knee + 0.02, -0.3), W(side * 0.14, knee - 0.02, -0.42), W(side * 0.14, knee - 0.36, -0.44)], 0.082 * scale, {n: 9, steps: 12}), {smooth: 80, ...COAT_VIOLET})
    s.add('velvet', turned([[0.001, 0], [0.09, 0.01], [0.085, 0.09], [0.07, 0.17], [0.075, 0.2], [0.001, 0.2]], 12), {at: W(side * 0.14, 0.16 - sy, -0.47), size: [1, 1, 1.45], turn: [0, turnY, 0], smooth: 60, ...VELVET})
    s.add('brass', ring(0.078, 0.012, {n: 14, m: 5}), {at: W(side * 0.14, 0.33 - sy, -0.46), turn: [PI / 2, 0, 0], ...GOLD})
    s.add('crystal', turned([[0.001, -0.07], [0.035, -0.03], [0.045, 0.02], [0.02, 0.07], [0.001, 0.08]], 6), {at: W(side * 0.055, knee + 0.13, -0.24), turn: [1.1, turnY, side * 0.5], ...CRYSTAL_HEAD})
    s.add('cloth', tube([W(side * 0.24, -0.02, -0.04), W(side * 0.27, -0.3, -0.1), W(side * 0.08, knee + 0.14, -0.22)], 0.062 * scale, {n: 8, steps: 10}), {smooth: 80, ...COAT_VIOLET})
  }
}

/**
 * Add the velvet barrel table with gold hoops and the softly glowing 5-finger golden hand
 * at `at` ([-5.1, 0, -7.4], barrel 0.95 high, glowing hand reaching up to y = 1.6).
 */
export function addBarrelAndHand(s, at = [-5.1, 0, -7.4]) {
  const [x, y, z] = at

  // 1. Tapered crimson velvet barrel drum (y = 0..0.95)
  const drum = turned(
    [
      [0.0, 0.0],
      [0.48, 0.0],
      [0.49, 0.06],
      [0.46, 0.48],
      [0.41, 0.91],
      [0.0, 0.91],
    ],
    20,
  )
  s.add('velvet', drum, {at: [x, y, z], smooth: 80, ...VELVET})

  // Three antique gold barrel hoops (bottom, middle, top rim) + gold tabletop plate
  s.add('brass', ring(0.49, 0.026, {n: 22, m: 6}), {at: [x, y + 0.05, z], turn: [PI / 2, 0, 0], smooth: 60, ...GOLD})
  s.add('brass', ring(0.462, 0.024, {n: 22, m: 6}), {at: [x, y + 0.48, z], turn: [PI / 2, 0, 0], smooth: 60, ...GOLD})
  const topCap = turned(
    [
      [0.0, 0.0],
      [0.435, 0.0],
      [0.445, 0.045],
      [0.42, 0.065],
      [0.0, 0.065],
    ],
    20,
  )
  s.add('brass', topCap, {at: [x, y + 0.89, z], smooth: 60, ...GOLD})

  // Turned gold pedestal plate directly under the golden hand
  const plate = turned(
    [
      [0.0, 0.0],
      [0.27, 0.0],
      [0.28, 0.03],
      [0.23, 0.06],
      [0.18, 0.085],
      [0.0, 0.085],
    ],
    18,
  )
  s.add('brass', plate, {at: [x, y + 0.95, z], smooth: 60, ...GOLD})

  // 2. Softly glowing 5-finger golden hand rising like a flame (y = 1.03..1.60)
  const hy = y + 1.04
  // Sculpted glowing palm base
  const palm = ball(0.135, 2)
  palm.scale(1.18, 1.05, 0.58)
  s.add('lamp', palm, {at: [x, hy + 0.11, z], smooth: 80, ...HAND_GLOW})

  // Five softly glowing flame-like fingers fanning gently upward
  const fingers = [
    {ox: -0.155, spread: -0.52, h: 0.30, r: 0.032}, // thumb
    {ox: -0.095, spread: -0.22, h: 0.44, r: 0.032}, // index
    {ox: -0.010, spread: -0.02, h: 0.51, r: 0.034}, // middle (reaches y ~ 1.60!)
    {ox: 0.075, spread: 0.18, h: 0.46, r: 0.032},   // ring
    {ox: 0.145, spread: 0.40, h: 0.35, r: 0.028},   // pinky
  ]
  for (const f of fingers) {
    const p0 = [x + f.ox * 0.7, hy + 0.12, z]
    const p1 = [x + f.ox + Math.sin(f.spread) * f.h * 0.45, hy + 0.12 + f.h * 0.52, z + 0.02]
    const p2 = [x + f.ox + Math.sin(f.spread) * f.h * 0.72, hy + 0.12 + f.h * 0.92, z - 0.01]
    s.add('lamp', tube([p0, p1, p2], f.r, {n: 8, steps: 8}), {smooth: 80, ...HAND_GLOW})
    s.add('lamp', ball(f.r * 0.85, 1), {at: p2, smooth: 80, ...HAND_GLOW})
  }
}

/**
 * Add the fringed velvet stool at `at` ([-2.29, 0, -3.8], top y = 0.66)
 * with three-lens opera glasses resting on top for guests with three eyes!
 */
export function addStoolAndOperaGlasses(s, at = [-2.29, 0, -3.8]) {
  const [x, y, z] = at

  // 1. Plush crimson velvet stool cushion (y = 0.44..0.66) + gold braid + hanging fringe
  const cush = turned(
    [
      [0.0, 0.44],
      [0.33, 0.44],
      [0.35, 0.52],
      [0.34, 0.61],
      [0.27, 0.655],
      [0.0, 0.665],
    ],
    18,
  )
  s.add('velvet', cush, {at: [x, y, z], smooth: 80, ...VELVET})

  // Gold braid trim & hanging fringe of 3-sided threads around the stool skirt
  s.add('rope', ring(0.345, 0.018, {n: 22, m: 6}), {at: [x, y + 0.46, z], turn: [PI / 2, 0, 0], ...GOLD_CORD})
  const nFringe = 44
  const pos = [], uv = []
  const pushTri = (a, b, c) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    uv.push(0, 1, 0, 0, 1, 0)
  }
  for (let i = 0; i < nFringe; i++) {
    const a = (i / nFringe) * TAU
    const len = 0.13 + 0.015 * Math.sin(i * 2.7)
    const tx = x + Math.cos(a) * 0.345, tz = z + Math.sin(a) * 0.345
    const r = 0.006
    const top = [], bot = []
    for (let k = 0; k < 3; k++) {
      const ka = a + (k * TAU) / 3
      top.push([tx + Math.cos(ka) * r, y + 0.45, tz + Math.sin(ka) * r])
      bot.push([tx + Math.cos(ka) * r * 0.8, y + 0.45 - len, tz + Math.sin(ka) * r * 0.8])
    }
    for (let k = 0; k < 3; k++) {
      const kn = (k + 1) % 3
      pushTri(top[k], bot[k], bot[kn])
      pushTri(top[k], bot[kn], top[kn])
    }
  }
  const fGeo = new T.BufferGeometry()
  fGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  fGeo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  fGeo.computeVertexNormals()
  s.add('rope', fGeo, GOLD_CORD)

  // Four curved antique brass stool legs down to y = 0
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + PI / 4
    const ca = Math.cos(a), sa = Math.sin(a)
    const legPts = [
      [x + ca * 0.26, y + 0.45, z + sa * 0.26],
      [x + ca * 0.31, y + 0.24, z + sa * 0.31],
      [x + ca * 0.27, y + 0.02, z + sa * 0.27],
    ]
    s.add('brass', tube(legPts, 0.024, {n: 7, steps: 6}), {smooth: 60, ...GOLD})
    s.add('brass', ball(0.028, 1), {at: legPts[2], ...GOLD})
  }

  // 2. Three-lens brass opera glasses standing proudly on the stool top, angled so brass barrels & bells read clearly!
  const gx = x + 0.02, gy = y + 0.72, gz = z + 0.03
  const rotY = -0.55 // angles barrels across the stool so the viewer sees full gleaming brass tubes + front lenses
  const c = Math.cos(rotY), sn = Math.sin(rotY)
  const GW = (lx, ly, lz) => [gx + lx * c + lz * sn, gy + ly, gz - lx * sn + lz * c]

  // Long stepped antique brass opera-glass barrel with eyepiece cuff, middle knurl & flared bell
  const barrel = turned(
    [
      [0.0, -0.135],
      [0.032, -0.135],
      [0.038, -0.125],
      [0.036, -0.10],
      [0.044, -0.02],
      [0.049, 0.00],
      [0.045, 0.018],
      [0.060, 0.105],
      [0.068, 0.130],
      [0.058, 0.138],
      [0.048, 0.126],
      [0.044, 0.105],
      [0.0, 0.105],
    ],
    16,
  )
  // Three brass barrels (two lower side-by-side + one elevated center third-eye barrel!)
  const barrelOffsets = [
    [-0.074, 0.0, 0],
    [0.074, 0.0, 0],
    [0.0, 0.070, 0.008],
  ]
  for (const [bx, by, bz] of barrelOffsets) {
    s.add('brass', barrel, {at: GW(bx, by, bz), turn: [PI / 2 - 0.12, rotY, 0], smooth: 60, ...GOLD})
    // Decorative dark-gold grip ring around mid-barrel
    s.add('brass', ring(0.050, 0.010, {n: 16, m: 6}), {
      at: GW(bx, by, bz - 0.005),
      turn: [0, rotY, 0],
      smooth: 60,
      ...DARK_GOLD,
    })
    // Recessed dark violet glass objective lens inside each front bell
    const lens = ball(0.048, 1)
    lens.scale(1, 1, 0.25)
    s.add('enamel', lens, {at: GW(bx, by + 0.012, bz + 0.112), turn: [-0.12, rotY, 0], smooth: 60, ...VIOLET})
  }
  // Prominent central brass bridge, upper crossbar, knurled focus wheel & lorgnette handle
  s.add('brass', block(0.165, 0.025, 0.042, 0.005), {at: GW(0, 0.005, -0.025), turn: [-0.12, rotY, 0], ...GOLD})
  s.add('brass', block(0.092, 0.020, 0.034, 0.004), {at: GW(0, 0.058, -0.015), turn: [-0.12, rotY, 0], ...GOLD})
  s.add('brass', turned([[0, 0], [0.028, 0], [0.028, 0.048], [0, 0.048]], 12), {
    at: GW(0, 0.016, -0.075),
    turn: [PI / 2 - 0.12, rotY, 0],
    ...GOLD,
  })
  // Worn dark-gold side grip handle extending cleanly to the left
  s.add('brass', tube([GW(-0.09, -0.01, -0.02), GW(-0.25, -0.035, -0.06)], 0.016, {n: 7, steps: 4}), {
    smooth: 60,
    ...DARK_GOLD,
  })
}
