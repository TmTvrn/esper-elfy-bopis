// Supporting props for Grin Theatre seats (#218):
// - Seated alien crystal guest (blue-violet crystal head with prisms & interior stars, plum spikes,
//   dark red stand-up collar with gold edge, violet cloth coat with embroidered gold stars & center seam)
// - Velvet barrel table with gold hoops + softly glowing 5-finger golden hand
// - Fringed velvet stool + 3-lens opera glasses for three-eyed guests
import {T, block, turned, tube, ring, ball, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, VELVET, VIOLET} from '../looks.mjs'

const CRYSTAL_HEAD = {a: '#3a4ac8', b: '#12164a', c: '#9ab8ff', k: [0.4]}
const PLUM_SPIKE = {a: '#6b2254', b: '#2a0c22', c: '#a04a84', wear: 0.2}
const COAT_VIOLET = {...VIOLET, a: '#5a4a8a', b: '#261c42', wear: 0.35}
const HAND_GLOW = {a: '#ffba44', c: '#fff0b8', k: [1.15]}
const GOLD_CORD = {a: '#e2a846', b: '#6b4214', c: '#f6d27a'}

/** Build a pointed hexagonal crystal prism (sharp facets, smooth: 0). */
function crystalPrism(r, h, tipH) {
  return turned(
    [
      [0.0, 0.0],
      [r * 0.92, 0.0],
      [r, h * 0.55],
      [r * 0.86, h],
      [0.0, h + tipH],
    ],
    6,
  )
}

/** Add one small embroidered 6-pointed gold star motif flush on the coat back. */
function addEmbroideredStar(s, at, turn = [0, 0, 0], size = 0.036) {
  for (let i = 0; i < 3; i++) {
    s.add('brass', block(size * 2, 0.006, 0.006, 0.001), {
      at,
      turn: [turn[0], turn[1], turn[2] + (i * PI) / 3],
      ...DARK_GOLD,
    })
  }
}

/**
 * Add one seated blue-crystal theatre guest seen from behind.
 * shouldersAt: [x, y, z] (e.g. [0.96, 1.18, -2.6]), tipY: ~1.95.
 */
export function addCrystalGuest(s, {shouldersAt, tipY = 1.95, turnY = 0, scale = 1, seed = 0}) {
  const [sx, sy, sz] = shouldersAt
  const c = Math.cos(turnY), sn = Math.sin(turnY)
  const W = (lx, ly, lz) => [sx + (lx * c + lz * sn) * scale, sy + ly * scale, sz + (-lx * sn + lz * c) * scale]

  // 1. Seated violet cloth coat torso, slender structured shoulders, sleeves & center back seam
  const torso = turned(
    [
      [0.0, -0.74],
      [0.33, -0.72],
      [0.31, -0.40],
      [0.28, -0.12],
      [0.32, 0.04],
      [0.21, 0.14],
      [0.12, 0.16],
      [0.0, 0.16],
    ],
    14,
  )
  torso.scale(0.86 * scale, scale, 0.64 * scale)
  s.add('cloth', torso, {at: [sx, sy, sz], turn: [0, turnY, 0], smooth: 80, ...COAT_VIOLET})

  // Structured shoulder caps & arms resting down into the chair
  for (const side of [-1, 1]) {
    const sh = ball(0.115 * scale, 2)
    sh.scale(1.05, 0.85, 0.90)
    s.add('cloth', sh, {at: W(side * 0.27, 0.01, -0.02), turn: [0, turnY, 0], smooth: 80, ...COAT_VIOLET})
    s.add(
      'cloth',
      tube([W(side * 0.29, -0.02, -0.02), W(side * 0.34, -0.32, 0.03), W(side * 0.29, -0.58, 0.14)], 0.086 * scale, {
        n: 8,
        steps: 6,
      }),
      {smooth: 80, ...COAT_VIOLET},
    )
  }

  // Crisp center vertical back seam
  s.add(
    'cloth',
    tube([W(0, 0.10, 0.175), W(0, -0.16, 0.195), W(0, -0.46, 0.205)], 0.010 * scale, {n: 5, steps: 5}),
    {smooth: 80, ...COAT_VIOLET},
  )

  // Delicate embroidered antique gold star motifs scattered across the coat back & shoulders
  const starSpots = [
    [-0.14, -0.04, 0.195, 0.036],
    [0.14, -0.02, 0.195, 0.034],
    [-0.19, -0.22, 0.195, 0.032],
    [0.18, -0.24, 0.195, 0.034],
    [-0.08, -0.28, 0.202, 0.030],
    [0.09, -0.16, 0.200, 0.031],
    [-0.23, 0.01, 0.12, 0.028],
    [0.23, 0.01, 0.12, 0.028],
  ]
  for (let i = 0; i < starSpots.length; i++) {
    const [lx, ly, lz, st] = starSpots[i]
    addEmbroideredStar(s, W(lx, ly, lz), [0, turnY, 0.2 * i + seed], st * scale)
  }

  // 2. Stand-up theatrical collar in dark red velvet with an antique gold edge
  const collar = turned(
    [
      [0.13, 0.07],
      [0.18, 0.11],
      [0.22, 0.19],
      [0.235, 0.23],
      [0.21, 0.24],
      [0.16, 0.16],
      [0.12, 0.10],
    ],
    16,
  )
  collar.scale(1.04 * scale, scale, 0.90 * scale)
  s.add('velvet', collar, {at: [sx, sy, sz], turn: [0.06, turnY, 0], smooth: 60, ...VELVET})
  // Crisp gold braid edge around top of stand-up collar
  const collarRim = ring(0.226 * scale, 0.013 * scale, {n: 18, m: 6})
  collarRim.scale(1.04, 0.90, 1)
  s.add('brass', collarRim, {at: W(0, 0.23, -0.01), turn: [PI / 2 + 0.06, turnY, 0], smooth: 60, ...GOLD})

  // 3. Faceted blue-violet crystal head (base lump + 1 tall central spire + 2 lower stepped prisms)
  const headBaseY = sy + 0.32 * scale
  const lump = ball(0.21 * scale, 1) // low-poly faceted crystal cranium
  lump.scale(0.96, 1.06, 0.92)
  s.add('crystal', lump, {at: [sx, headBaseY, sz], turn: [0.06, turnY + 0.25 + seed, -0.04], ...CRYSTAL_HEAD})

  // One unmistakable tall central pointed hexagonal crystal prism rising cleanly to tipY (~1.95)
  const spireStartY = sy + 0.31 * scale
  const totalSpireH = Math.max(0.36, (tipY - spireStartY) / scale)
  s.add('crystal', crystalPrism(0.125 * scale, totalSpireH * 0.66 * scale, totalSpireH * 0.34 * scale), {
    at: W(0.01, 0.31, -0.01),
    turn: [-0.04, turnY + 0.15, -0.05],
    ...CRYSTAL_HEAD,
  })
  // Two lower asymmetric stepped shoulder-prisms nestled tightly against the central spire
  s.add('crystal', crystalPrism(0.082 * scale, 0.17 * scale, 0.10 * scale), {
    at: W(-0.105, 0.29, 0.03),
    turn: [0.08, turnY - 0.2, 0.20],
    ...CRYSTAL_HEAD,
  })
  s.add('crystal', crystalPrism(0.076 * scale, 0.14 * scale, 0.09 * scale), {
    at: W(0.11, 0.28, 0.04),
    turn: [0.06, turnY + 0.3, -0.18],
    ...CRYSTAL_HEAD,
  })

  // Tiny sparkling stars shimmering inside the translucent crystal head & spire
  const innerStars = [
    [0.01, 0.44, 0.02],
    [-0.07, 0.36, 0.04],
    [0.07, 0.38, -0.03],
    [0.02, 0.58, 0.0],
    [-0.03, 0.30, -0.04],
  ]
  for (const [ix, iy, iz] of innerStars) {
    s.add('lamp', ball(0.011 * scale, 0), {at: W(ix, iy, iz), ...HAND_GLOW})
  }

  // 4. Thin pointed plum crystal spikes fanning out at each side of the lower head
  for (const side of [-1, 1]) {
    for (const [angZ, len] of [
      [0.14, 0.17],
      [-0.12, 0.20],
      [-0.40, 0.15],
    ]) {
      const sp = turned([[0, 0], [0.021 * scale, 0], [0.013 * scale, len * 0.5 * scale], [0, len * scale]], 5)
      s.add('enamel', sp, {
        at: W(side * 0.18, 0.28, 0.0),
        turn: [0, turnY, side * (-PI / 2 + angZ)],
        ...PLUM_SPIKE,
      })
    }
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

  // 2. Three-lens opera glasses resting on the stool top (for guests with three eyes!)
  const gx = x + 0.04, gy = y + 0.715, gz = z + 0.05
  const rotY = 0.45
  const c = Math.cos(rotY), sn = Math.sin(rotY)
  const GW = (lx, ly, lz) => [gx + lx * c + lz * sn, gy + ly, gz - lx * sn + lz * c]

  const barrel = turned(
    [
      [0.0, -0.085],
      [0.028, -0.085],
      [0.032, -0.06],
      [0.036, 0.01],
      [0.052, 0.075],
      [0.056, 0.09],
      [0.048, 0.09],
      [0.044, 0.075],
      [0.0, 0.075],
    ],
    14,
  )
  // Three brass barrels (left, right, and slightly raised center third-eye barrel!)
  const barrelOffsets = [
    [-0.062, 0.0, 0],
    [0.062, 0.0, 0],
    [0.0, 0.058, 0.006],
  ]
  for (const [bx, by, bz] of barrelOffsets) {
    s.add('brass', barrel, {at: GW(bx, by, bz), turn: [PI / 2, rotY, 0], smooth: 60, ...GOLD})
    // Violet glass objective lens inside each front bell
    const lens = ball(0.042, 1)
    lens.scale(1, 1, 0.3)
    s.add('enamel', lens, {at: GW(bx, by, bz + 0.078), turn: [0, rotY, 0], smooth: 60, ...VIOLET})
  }
  // Central brass bridge, focus wheel & worn dark-gold side grip handle
  s.add('brass', block(0.14, 0.022, 0.036, 0.005), {at: GW(0, 0.01, -0.02), turn: [0, rotY, 0], ...GOLD})
  s.add('brass', turned([[0, 0], [0.022, 0], [0.022, 0.035], [0, 0.035]], 10), {
    at: GW(0, 0.01, -0.055),
    turn: [PI / 2, rotY, 0],
    ...GOLD,
  })
  // Worn side grip handle extending to the left
  s.add('brass', tube([GW(-0.08, -0.01, -0.02), GW(-0.22, -0.03, -0.06)], 0.015, {n: 6, steps: 3}), {
    smooth: 60,
    ...DARK_GOLD,
  })
}
