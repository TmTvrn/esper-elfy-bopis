// Reusable procedural parts for Grin Theatre rails, gears, lanterns, and rail tassels.
import {T, block, turned, slab, tube, ring, ball, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {GOLD, IRON, BULB} from '../looks.mjs'

const GREASE = {a: '#2b1d14', b: '#110a06', c: '#4a3220', rough: 0.35, wear: 0.15}
const GOLD_CORD = {a: '#e2a846', b: '#6b4214', c: '#f6d27a'}

/**
 * Add one complete ornate clockwork gear into `into` (a rotating Set3 part).
 * - Real trapezoidal teeth (5 cm thick) with beveled edges
 * - 5 gracefully curved S-shaped spokes
 * - Stepped rim + central hub with hexagonal nut & axle bolt
 * - Dark grease built up in the valleys between the teeth
 */
export function addGear(s, {into, pitchR, teeth = 20, thick = 0.05, spokes = 5}) {
  const addend = pitchR * 0.115
  const dedend = pitchR * 0.105
  const rRoot = pitchR - dedend
  const rTip = pitchR + addend
  const rInner = rRoot * 0.78
  const rHub = rRoot * 0.24

  // 1. Outer toothed ring (slab with explicit trapezoidal teeth)
  const toothPts = []
  const step = TAU / teeth
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step
    const a1 = a0 + step * 0.18
    const a2 = a0 + step * 0.32
    const a3 = a0 + step * 0.62
    const a4 = a0 + step * 0.76
    toothPts.push([Math.cos(a1) * rRoot, Math.sin(a1) * rRoot])
    toothPts.push([Math.cos(a2) * rTip, Math.sin(a2) * rTip])
    toothPts.push([Math.cos(a3) * rTip, Math.sin(a3) * rTip])
    toothPts.push([Math.cos(a4) * rRoot, Math.sin(a4) * rRoot])
  }
  // Build annular toothed rim by creating the outer ring + individual teeth on top of a stepped rim ring
  // (using ring + individual beveled tooth blocks keeps the center genuinely open!)
  const rimMid = (rRoot + rInner) * 0.5
  const rimRad = (rRoot - rInner) * 0.5
  s.add('brass', ring(rimMid, Math.max(rimRad, thick * 0.52), {n: teeth * 2, m: 6}), {into, ...GOLD})

  // Real 5 cm thick trapezoidal teeth with cut edges
  const toothW = (TAU * pitchR) / (teeth * 2.15)
  const toothH = addend + dedend * 0.85
  const toothGeo = slab(
    [
      [-toothW * 0.62, 0],
      [toothW * 0.62, 0],
      [toothW * 0.42, toothH],
      [-toothW * 0.42, toothH],
    ],
    thick,
    0.007,
  )
  for (let i = 0; i < teeth; i++) {
    const ang = i * step
    const rBase = rRoot - 0.008
    s.add('brass', toothGeo, {
      into,
      at: [Math.cos(ang) * rBase, Math.sin(ang) * rBase, 0],
      turn: [0, 0, ang - PI / 2],
      ...GOLD,
    })
  }

  // Dark grease built up in every valley between teeth + around hub collar
  const valleyGeo = block(toothW * 0.78, dedend * 0.75, thick * 0.86, 0.004)
  for (let i = 0; i < teeth; i++) {
    const ang = (i + 0.5) * step
    const rVal = rRoot + dedend * 0.12
    s.add('steel', valleyGeo, {
      into,
      at: [Math.cos(ang) * rVal, Math.sin(ang) * rVal, 0],
      turn: [0, 0, ang - PI / 2],
      ...GREASE,
    })
  }

  // 2. Five gracefully curved S-shaped spokes from hub to inner rim
  const spokeR = Math.max(0.018, pitchR * 0.045)
  for (let k = 0; k < spokes; k++) {
    const baseAng = (k * TAU) / spokes
    const pts = []
    for (let j = 0; j <= 6; j++) {
      const t = j / 6
      const r = rHub * 0.85 + (rInner * 1.04 - rHub * 0.85) * t
      const bend = 0.28 * Math.sin(t * PI * 2) * (1 - 0.2 * t)
      const a = baseAng + bend
      pts.push([Math.cos(a) * r, Math.sin(a) * r, 0])
    }
    s.add('brass', tube(pts, spokeR, {n: 6, steps: 8}), {into, ...GOLD})
  }

  // 3. Stepped circular hub + hexagonal nut + axle bolt
  const hubGeo = turned(
    [
      [0.01, -thick * 0.75],
      [rHub, -thick * 0.75],
      [rHub * 1.06, -thick * 0.45],
      [rHub * 1.06, thick * 0.45],
      [rHub, thick * 0.75],
      [rHub * 0.65, thick * 0.85],
      [0.0, thick * 0.85],
    ],
    14,
  )
  s.add('brass', hubGeo, {into, turn: [PI / 2, 0, 0], ...GOLD})

  // Hexagonal brass nut on the front face
  const nutR = rHub * 0.56
  const hexPts = Array.from({length: 6}, (_, i) => [
    Math.cos((i * TAU) / 6) * nutR,
    Math.sin((i * TAU) / 6) * nutR,
  ])
  s.add('brass', slab(hexPts, thick * 0.55, 0.006), {
    into,
    at: [0, 0, thick * 0.75],
    ...GOLD,
  })
  // Dark grease ring around hub nut
  s.add('steel', ring(nutR * 1.05, nutR * 0.14, {n: 12, m: 5}), {
    into,
    at: [0, 0, thick * 0.72],
    ...GREASE,
  })
}

/**
 * Add one 6-sided hanging theatre lantern (0.95 m total height, wider above) centered at `at`.
 * Includes: short iron chain + S-hook, brass hanging ring, stepped hexagonal roof,
 * tapered 6-sided GOLD frame with cut edges, warm glowing `lamp` panes, stepped base, and finial drop.
 */
export function addLantern(s, {at, chainTopY}) {
  const [x, y, z] = at
  // Total lantern body spans ~0.95 m: from y - 0.48 (finial tip) to y + 0.47 (hanging ring top)
  const rTop = 0.255
  const rBot = 0.175
  const yTop = y + 0.20
  const yBot = y - 0.24

  // 1. Stepped hexagonal roof + ventilation tier + top finial cap (6-sided turned profile!)
  const roof = turned(
    [
      [0.0, 0.22],
      [0.055, 0.20],
      [0.065, 0.16],
      [0.125, 0.14],
      [0.12, 0.09],
      [0.195, 0.065],
      [0.27, 0.018],
      [0.29, 0.0],
      [0.275, -0.025],
      [0.22, -0.025],
    ],
    6,
  )
  s.add('brass', roof, {at: [x, yTop, z], ...GOLD})

  // Hanging ring at top of roof
  s.add('brass', ring(0.052, 0.013, {n: 14, m: 6}), {at: [x, yTop + 0.255, z], ...GOLD})

  // Short dark iron chain links + S-hook rising to `chainTopY`
  const linkH = 0.068
  const startY = yTop + 0.31
  const endY = Math.max(startY + linkH * 2, chainTopY)
  const links = Math.max(3, Math.round((endY - startY) / linkH))
  for (let i = 0; i < links; i++) {
    const ly = startY + (i + 0.5) * ((endY - startY) / links)
    s.add('steel', ring(0.028, 0.008, {n: 10, m: 5}), {
      at: [x, ly, z],
      turn: [0, (i % 2) * (PI / 2), 0],
      scale: [0.75, 1.35, 0.75],
      ...IRON,
    })
  }
  // Top S-hook gripping rail
  s.add('steel', ring(0.042, 0.01, {n: 12, m: 5, arc: PI * 1.45}), {
    at: [x, endY + 0.02, z],
    turn: [0, 0, -0.4],
    ...IRON,
  })

  // 2. Six-sided tapered brass cage frame (6 thick corner ribs + top/bottom hexagonal collars)
  for (let i = 0; i < 6; i++) {
    const ang = (i * TAU) / 6 + PI / 6
    const pTop = [x + Math.cos(ang) * rTop, yTop - 0.01, z + Math.sin(ang) * rTop]
    const pBot = [x + Math.cos(ang) * rBot, yBot + 0.01, z + Math.sin(ang) * rBot]
    s.add('brass', tube([pTop, pBot], 0.024, {n: 5, steps: 2}), GOLD)
  }
  // Crisp hexagonal top & bottom frame collars around panes
  s.add('brass', ring(rTop * 0.98, 0.02, {n: 6, m: 5}), {at: [x, yTop - 0.025, z], turn: [PI / 2, 0, PI / 6], ...GOLD})
  s.add('brass', ring(rBot * 0.99, 0.018, {n: 6, m: 5}), {at: [x, yBot + 0.02, z], turn: [PI / 2, 0, PI / 6], ...GOLD})

  // 3. Thick warm glowing amber glass panes (6-sided tapered `lamp` core inside the ribs)
  const panes = turned(
    [
      [0.0, yBot - y + 0.01],
      [rBot * 0.89, yBot - y + 0.01],
      [rTop * 0.89, yTop - y - 0.015],
      [0.0, yTop - y - 0.015],
    ],
    6,
  )
  s.add('lamp', panes, {at: [x, y, z], ...BULB})

  // 4. Stepped hexagonal base molding + turned finial drop below
  const base = turned(
    [
      [0.0, -0.24],
      [0.032, -0.20],
      [0.022, -0.155],
      [0.055, -0.135],
      [0.048, -0.10],
      [0.115, -0.075],
      [0.185, -0.035],
      [0.205, 0.0],
      [0.185, 0.022],
      [0.0, 0.022],
    ],
    6,
  )
  s.add('brass', base, {at: [x, yBot, z], ...GOLD})
}

/**
 * Add one small gold rail tassel hanging from `topAt`:
 * short cord + gold cap + ~14 cm skirt of 3-sided threads, slightly varied per seed.
 */
export function addMiniTassel(s, {topAt, drop = 0.24, seed = 0}) {
  const [x, y, z] = topAt
  const len = 0.145 * (0.9 + 0.2 * Math.sin(seed * 2.3))
  const sway = 0.015 * Math.sin(seed * 3.1)
  const capY = y - drop

  // Hanging cord
  s.add(
    'rope',
    tube(
      [
        [x, y, z],
        [x + sway * 0.5, (y + capY) * 0.5, z + 0.008],
        [x + sway, capY + 0.025, z],
      ],
      0.012,
      {n: 4, steps: 4},
    ),
    GOLD_CORD,
  )
  // Turned gold cap
  const cap = turned(
    [
      [0.01, -0.012],
      [0.044, -0.01],
      [0.048, 0.018],
      [0.030, 0.044],
      [0.0, 0.056],
    ],
    8,
  )
  s.add('brass', cap, {at: [x + sway, capY, z], ...GOLD})

  // Skirt of 10 three-sided threads (compact for budget, still clearly fibrous!)
  const pos = []
  const uv = []
  const pushTri = (a, b, c) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    uv.push(0, 1, 0, 0, 1, 0)
  }
  const nThreads = 10
  for (let i = 0; i < nThreads; i++) {
    const ang = (i / nThreads) * TAU + seed
    const h = len * (0.88 + 0.22 * Math.sin(i * 2.7 + seed))
    const tx = x + sway + Math.cos(ang) * 0.032
    const tz = z + Math.sin(ang) * 0.032
    const bx = x + sway + Math.cos(ang) * 0.062 + 0.005 * Math.sin(i + seed)
    const bz = z + Math.sin(ang) * 0.062 + 0.005 * Math.cos(i + seed)
    const r = 0.0072
    const top = [], bot = []
    for (let k = 0; k < 3; k++) {
      const ka = ang + (k * TAU) / 3
      top.push([tx + Math.cos(ka) * r, capY - 0.006, tz + Math.sin(ka) * r])
      bot.push([bx + Math.cos(ka) * r * 0.8, capY - 0.006 - h, bz + Math.sin(ka) * r * 0.8])
    }
    for (let k = 0; k < 3; k++) {
      const kn = (k + 1) % 3
      pushTri(top[k], bot[k], bot[kn])
      pushTri(top[k], bot[kn], top[kn])
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  s.add('rope', g, GOLD_CORD)
}

/** Add a small gold pulley + iron hook clamp mounted on the lower rail at `at`. */
export function addPulleyClamp(s, at) {
  const [x, y, z] = at
  // Gold clamp collar around iron pipe
  s.add('brass', ring(0.055, 0.018, {n: 10, m: 5}), {at: [x, y, z], turn: [0, PI / 2, 0], ...GOLD})
  // Pulley wheel hanging slightly below
  s.add('brass', ring(0.058, 0.016, {n: 12, m: 5}), {at: [x, y - 0.08, z], ...GOLD})
  s.add('steel', ball(0.022, 1), {at: [x, y - 0.08, z], ...IRON})
  // Iron hook below pulley
  s.add('steel', ring(0.032, 0.008, {n: 10, m: 4, arc: PI * 1.35}), {
    at: [x, y - 0.16, z],
    turn: [0, 0, -2.2],
    ...IRON,
  })
}
