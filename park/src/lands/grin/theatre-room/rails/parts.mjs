// Reusable procedural parts for Grin Theatre rails, gears, lanterns, and rail tassels.
import {T, block, turned, slab, tube, ring, ball, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {GOLD, IRON, BULB} from '../looks.mjs'

const GREASE = {a: '#2b1d14', b: '#110a06', c: '#4a3220', rough: 0.35, wear: 0.15}
const GOLD_CORD = {a: '#e2a846', b: '#6b4214', c: '#f6d27a'}

/**
 * Add one complete sturdy clockwork gear into `into` (a rotating Set3 part).
 * - Real trapezoidal teeth (5 cm thick) with beveled edges & dark grease in valleys
 * - Broad sturdy rim, 6 (or 5) straight tapering spokes (>= 9 cm wide), round domed hub
 */
export function addGear(s, {into, pitchR, teeth = 20, thick = 0.05, spokes = 6}) {
  const addend = pitchR * 0.115
  const dedend = pitchR * 0.105
  const rRoot = pitchR - dedend
  const rTip = pitchR + addend
  const rInner = rRoot * 0.67 // broader sturdy rim
  const rHub = rRoot * 0.30 // larger round domed hub

  // 1. Broad sturdy rim (flattened torus + stepped inner lip; scale baked into geo to keep 1 brass mesh/gear)
  const rimMid = (rRoot + rInner) * 0.5
  const rimHalf = (rRoot - rInner) * 0.5
  const rimGeo = ring(rimMid, rimHalf, {n: teeth * 2, m: 8})
  rimGeo.scale(1, 1, Math.min(1, (thick * 0.72) / rimHalf))
  s.add('brass', rimGeo, {into, ...GOLD})
  // Crisp raised outer & inner rim flanges
  s.add('brass', ring(rRoot - 0.012, 0.022, {n: teeth * 2, m: 6}), {into, ...GOLD})
  s.add('brass', ring(rInner + 0.012, 0.020, {n: teeth * 2, m: 6}), {into, ...GOLD})

  // Real 5 cm thick trapezoidal teeth with cut edges
  const step = TAU / teeth
  const toothW = (TAU * pitchR) / (teeth * 2.1)
  const toothH = addend + dedend * 0.88
  const toothGeo = slab(
    [
      [-toothW * 0.64, 0],
      [toothW * 0.64, 0],
      [toothW * 0.44, toothH],
      [-toothW * 0.44, toothH],
    ],
    thick,
    0.008,
  )
  for (let i = 0; i < teeth; i++) {
    const ang = i * step
    const rBase = rRoot - 0.01
    s.add('brass', toothGeo, {
      into,
      at: [Math.cos(ang) * rBase, Math.sin(ang) * rBase, 0],
      turn: [0, 0, ang - PI / 2],
      ...GOLD,
    })
  }

  // Dark grease built up in every valley between teeth
  const valleyGeo = block(toothW * 0.80, dedend * 0.78, thick * 0.88, 0.004)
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

  // 2. Five or six straight, tapering spokes (at least 9 cm wide on big gears, proportional on small)
  const wHub = Math.max(0.095, pitchR * 0.21)
  const wRim = Math.max(0.088, pitchR * 0.15)
  const spokeLen = rInner - rHub + 0.06
  const spokeGeo = slab(
    [
      [-wHub * 0.5, 0],
      [wHub * 0.5, 0],
      [wRim * 0.5, spokeLen],
      [-wRim * 0.5, spokeLen],
    ],
    thick * 0.88,
    0.008,
  )
  for (let k = 0; k < spokes; k++) {
    const ang = (k * TAU) / spokes
    const rStart = rHub - 0.03
    s.add('brass', spokeGeo, {
      into,
      at: [Math.cos(ang) * rStart, Math.sin(ang) * rStart, 0],
      turn: [0, 0, ang - PI / 2],
      ...GOLD,
    })
  }

  // 3. Round domed circular hub + axle boss + dark grease collar
  const hubGeo = turned(
    [
      [0.01, -thick * 0.85],
      [rHub, -thick * 0.85],
      [rHub * 1.08, -thick * 0.45],
      [rHub * 1.08, thick * 0.45],
      [rHub, thick * 0.82],
      [rHub * 0.82, thick * 1.18],
      [rHub * 0.54, thick * 1.48],
      [rHub * 0.24, thick * 1.64],
      [0.0, thick * 1.68],
    ],
    16,
  )
  s.add('brass', hubGeo, {into, turn: [PI / 2, 0, 0], ...GOLD})

  // Dark grease ring around hub collar
  s.add('steel', ring(rHub * 0.96, rHub * 0.10, {n: 14, m: 5}), {
    into,
    at: [0, 0, thick * 0.78],
    ...GREASE,
  })
}

/**
 * Add one 6-sided hanging theatre lantern (~1.20 m total height, 25% bigger with taller domed cap)
 * centered at `at`. Includes short iron chain + S-hook, brass hanging ring, tall domed hexagonal cap,
 * tapered 6-sided GOLD cage frame with cut edges, warm glowing `lamp` panes, stepped base, and finial drop.
 */
export function addLantern(s, {at, chainTopY}) {
  const [x, y, z] = at
  const rTop = 0.32
  const rBot = 0.215
  const yTop = y + 0.24
  const yBot = y - 0.30

  // 1. Taller domed hexagonal roof + ventilation tier + finial spire
  const roof = turned(
    [
      [0.0, 0.44],
      [0.048, 0.41],
      [0.058, 0.35],
      [0.105, 0.32],
      [0.125, 0.25],
      [0.195, 0.19],
      [0.265, 0.12],
      [0.325, 0.045],
      [0.365, 0.01],
      [0.355, -0.025],
      [0.28, -0.025],
    ],
    6,
  )
  s.add('brass', roof, {at: [x, yTop, z], ...GOLD})

  // Hanging ring at top of taller domed cap
  s.add('brass', ring(0.062, 0.016, {n: 14, m: 6}), {at: [x, yTop + 0.48, z], ...GOLD})

  // Short dark iron chain links + S-hook rising to `chainTopY`
  const linkH = 0.072
  const startY = yTop + 0.54
  const endY = Math.max(startY + linkH * 2, chainTopY)
  const links = Math.max(2, Math.round((endY - startY) / linkH))
  for (let i = 0; i < links; i++) {
    const ly = startY + (i + 0.5) * ((endY - startY) / links)
    s.add('steel', ring(0.032, 0.009, {n: 10, m: 5}), {
      at: [x, ly, z],
      turn: [0, (i % 2) * (PI / 2), 0],
      scale: [0.75, 1.35, 0.75],
      ...IRON,
    })
  }
  s.add('steel', ring(0.046, 0.011, {n: 12, m: 5, arc: PI * 1.45}), {
    at: [x, endY + 0.02, z],
    turn: [0, 0, -0.4],
    ...IRON,
  })

  // 2. Six-sided tapered brass cage frame (6 thick corner ribs + top/bottom hexagonal collars)
  for (let i = 0; i < 6; i++) {
    const ang = (i * TAU) / 6 + PI / 6
    const pTop = [x + Math.cos(ang) * rTop, yTop - 0.01, z + Math.sin(ang) * rTop]
    const pBot = [x + Math.cos(ang) * rBot, yBot + 0.01, z + Math.sin(ang) * rBot]
    s.add('brass', tube([pTop, pBot], 0.028, {n: 5, steps: 2}), GOLD)
  }
  s.add('brass', ring(rTop * 0.98, 0.024, {n: 6, m: 5}), {at: [x, yTop - 0.025, z], turn: [PI / 2, 0, PI / 6], ...GOLD})
  s.add('brass', ring(rBot * 0.99, 0.022, {n: 6, m: 5}), {at: [x, yBot + 0.02, z], turn: [PI / 2, 0, PI / 6], ...GOLD})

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
      [0.0, -0.30],
      [0.038, -0.25],
      [0.026, -0.195],
      [0.068, -0.17],
      [0.058, -0.125],
      [0.145, -0.095],
      [0.23, -0.045],
      [0.255, 0.0],
      [0.23, 0.028],
      [0.0, 0.028],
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
