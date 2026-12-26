import {loft, limb, eye} from 'parts'

const WOOD = '#b06d38'
const WOOD_DARK = '#6e401d'
const WOOD_HI = '#cc864b'
const FACE = '#c7a8eb'
const FACE_SH = '#a684cf'
const TOP = '#f5eedc'
const TOP_EDGE = '#d9cbb0'
const GOLD = '#e8b63a'
const GOLD_DARK = '#b5831d'
const FOOT = '#2b2438'
const TEAL = '#26a3ad'
const CORAL = '#e85d68'
const CREAM = '#faf6eb'
const SKY = '#7ec4e8'
const CORD = '#e3d2ab'
const BROW = '#2a1d3d'

function buildLeg(b, pts, radii, footOpts) {
  limb(b, pts, radii, {n: 7, c: [WOOD_DARK, WOOD]})
  const foot = pts[pts.length - 1]
  const ankle = pts[pts.length - 2]
  // Brass ankle cuff(s)
  const cx = ankle[0] * 0.45 + foot[0] * 0.55
  const cy = ankle[1] * 0.45 + foot[1] * 0.55
  const cz = ankle[2] * 0.45 + foot[2] * 0.55
  b.ring(footOpts.cuffR || 0.056, 0.014, cx, cy, cz, {n: 10, m: 4, c: GOLD, rx: Math.PI / 2})
  if (footOpts.doubleCuff) {
    b.ring(0.052, 0.011, cx, cy + 0.042, cz, {n: 10, m: 4, c: GOLD_DARK, rx: Math.PI / 2})
  }
  // Distinct animal-like hoof/paw pad sitting flat on y = 0
  b.at(foot[0], 0, foot[2], footOpts.turn || 0, () => {
    b.chamfer(footOpts.w, 0.068, footOpts.d, 0, 0.034, -0.015, {r: 0.022, c: FOOT})
    if (footOpts.brassToe) {
      b.box(footOpts.w * 0.55, 0.036, 0.04, 0, 0.028, -footOpts.d * 0.46, {c: GOLD})
    }
  })
}

function buildBody(b) {
  // Closed dark-walnut under-chassis hip frame (head cabinet swivels cleanly on top!)
  b.chamfer(0.56, 0.10, 0.54, 0, 0.52, 0, {r: 0.028, c: WOOD_DARK})
  b.cyl(0.18, 0.06, 0, 0.58, 0, {n: 10, c: GOLD_DARK})

  // === FOUR BENT ANIMAL-LIKE LEGS THAT DIFFER FROM ONE ANOTHER (floor y = 0) ===
  // 1. Front-left (-x, -z): graceful forward-stepping cabriole curve
  buildLeg(b, [
    [-0.22, 0.50, -0.20],
    [-0.29, 0.34, -0.29],
    [-0.25, 0.16, -0.25],
    [-0.27, 0.05, -0.29],
  ], [0.052, 0.044, 0.036, 0.042], {w: 0.115, d: 0.15, turn: 0.22, brassToe: true})

  // 2. Front-right (+x, -z): sturdy planted stance with knobby knee & double brass cuff
  buildLeg(b, [
    [0.22, 0.50, -0.20],
    [0.27, 0.31, -0.17],
    [0.28, 0.14, -0.23],
    [0.28, 0.05, -0.23],
  ], [0.055, 0.052, 0.038, 0.044], {w: 0.125, d: 0.135, turn: -0.15, doubleCuff: true})

  // 3. Rear-left (-x, +z): animal hock-bent hind leg kicking back then forward
  buildLeg(b, [
    [-0.22, 0.50, 0.20],
    [-0.26, 0.35, 0.29],
    [-0.24, 0.18, 0.33],
    [-0.26, 0.05, 0.25],
  ], [0.054, 0.046, 0.036, 0.042], {w: 0.115, d: 0.145, turn: -0.12, brassToe: false})

  // 4. Rear-right (+x, +z): jaunty angled step with thicker carved calf
  buildLeg(b, [
    [0.22, 0.50, 0.20],
    [0.31, 0.34, 0.22],
    [0.27, 0.17, 0.28],
    [0.29, 0.05, 0.30],
  ], [0.052, 0.056, 0.036, 0.042], {w: 0.12, d: 0.15, turn: 0.18, brassToe: true})
}

function buildHead(b) {
  // === TAPERED WOODEN CABINET BODY (solid axis-aligned squared loft flush with pilasters) ===
  loft(b, [
    [0.54, 0.31, 0.295, 0],
    [0.68, 0.33, 0.315, 0],
    [0.96, 0.36, 0.34, 0],
    [1.20, 0.385, 0.36, 0],
    [1.23, 0.37, 0.345, 0],
  ], {n: 12, square: 0.85, c: [WOOD_DARK, WOOD]})

  // Corner wood pilasters / vertical edge moldings hugging the 4 corners seamlessly
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      limb(b, [
        [sx * 0.275, 0.54, sz * 0.262],
        [sx * 0.345, 1.20, sz * 0.322],
      ], [0.032, 0.036], {n: 6, c: WOOD_HI})
    }
  }

  // === WAVY SCALLOPED APRON AROUND BOTTOM OF CABINET ===
  for (let i = -2; i <= 2; i++) {
    const off = i * 0.112
    const dip = i % 2 === 0 ? 0.512 : 0.530
    b.ball(0.056, off, dip, -0.295, {c: WOOD_DARK, s: [1.18, 0.85, 0.42], detail: 1})
    b.ball(0.056, off, dip, 0.295, {c: WOOD_DARK, s: [1.18, 0.85, 0.42], detail: 1})
    b.ball(0.056, -0.305, dip, off, {c: WOOD_DARK, s: [0.42, 0.85, 1.18], detail: 1})
    b.ball(0.056, 0.305, dip, off, {c: WOOD_DARK, s: [0.42, 0.85, 1.18], detail: 1})
  }
  for (const [ox, oz] of [[0, -0.315], [0, 0.315], [-0.325, 0], [0.325, 0]]) {
    b.box(0.044, 0.036, 0.044, ox, 0.510, oz, {c: GOLD, rz: Math.PI / 4})
  }

  // === FRONT FACE PANEL (LAVENDER-LILAC WITH EYES, BRASS CHEEK HANDLES & DRAWER MOUTH) ===
  b.chamfer(0.55, 0.53, 0.042, 0, 0.88, -0.335, {r: 0.018, c: FACE, rx: -0.10})
  // Decorative side wood panels on left & right sides
  for (const s of [-1, 1]) {
    b.chamfer(0.030, 0.43, 0.44, s * 0.345, 0.88, 0, {r: 0.012, c: WOOD_DARK, rz: s * 0.10})
    b.chamfer(0.022, 0.33, 0.34, s * 0.356, 0.88, 0, {r: 0.010, c: WOOD_HI, rz: s * 0.10})
  }

  // Big warm violet-iris eyes & sculpted curved brows
  for (const s of [-1, 1]) {
    eye(b, s * 0.115, 0.99, -0.372, 0.068, {iris: '#6d3cb8', white: '#fcfaf5', lid: 0.15, turn: s * 0.10})
    limb(b, [
      [s * 0.052, 1.078, -0.376],
      [s * 0.118, 1.096, -0.378],
      [s * 0.180, 1.070, -0.366],
    ], [0.014, 0.018, 0.012], {n: 5, c: BROW})

    // BRASS DRAWER HANDLES AS CHEEKS!
    b.cyl(0.042, 0.018, s * 0.21, 0.86, -0.362, {n: 8, c: GOLD_DARK, rx: Math.PI / 2})
    b.ring(0.036, 0.010, s * 0.21, 0.838, -0.382, {n: 10, m: 4, c: GOLD, rx: 0.25})
  }

  // DRAWER AS THE MOUTH! (Slightly pulled-out open drawer with bookmark tongue & brass knob)
  b.at(0, 0.72, -0.365, 0, () => {
    b.chamfer(0.30, 0.12, 0.11, 0, 0, 0, {r: 0.012, c: FACE_SH, rx: 0.06})
    b.box(0.24, 0.072, 0.085, 0, 0.025, -0.018, {c: '#261830', rx: 0.06})
    b.box(0.088, 0.016, 0.080, 0.015, 0.018, -0.052, {c: CORAL, rx: 0.22, ry: -0.15})
    b.chamfer(0.31, 0.055, 0.026, 0, -0.036, -0.054, {r: 0.008, c: WOOD_HI, rx: 0.06})
    b.ball(0.022, 0, -0.036, -0.074, {c: GOLD, detail: 1})
  })

  // === DESKTOP & SERVICE PROPS ===
  b.chamfer(0.88, 0.068, 0.83, 0, 1.245, 0, {r: 0.020, c: [TOP_EDGE, TOP]})
  b.cyl(0.076, 0.018, 0.24, 1.288, -0.21, {n: 10, c: FOOT})
  b.ball(0.068, 0.24, 1.305, -0.21, {c: GOLD, s: [1.0, 0.78, 1.0], detail: 1})
  b.cyl(0.016, 0.022, 0.24, 1.362, -0.21, {n: 6, c: CREAM})
  b.box(0.18, 0.016, 0.22, -0.21, 1.288, -0.18, {c: '#f5dc78', ry: 0.14})
  b.box(0.15, 0.008, 0.18, -0.21, 1.298, -0.18, {c: CREAM, ry: 0.14})
  limb(b, [[-0.14, 1.308, -0.23], [-0.26, 1.308, -0.11]], [0.009, 0.008], {n: 5, c: GOLD})
  b.cyl(0.058, 0.135, 0.02, 1.345, 0.16, {r2: 0.052, n: 10, c: TEAL})
  limb(b, [[0.01, 1.38, 0.15], [-0.04, 1.525, 0.13]], [0.011, 0.010], {n: 5, c: CORAL})
  limb(b, [[0.02, 1.38, 0.16], [0.025, 1.535, 0.17]], [0.011, 0.010], {n: 5, c: GOLD})
  limb(b, [[0.03, 1.38, 0.16], [0.085, 1.515, 0.14]], [0.011, 0.010], {n: 5, c: '#8d57c7'})

  // === BACK DESIGN: PIGEONHOLES WITH LETTERS + PULL-CORD TAIL ===
  b.box(0.54, 0.44, 0.055, 0, 0.89, 0.330, {c: '#291a10', rx: 0.10})
  b.box(0.56, 0.026, 0.085, 0, 1.10, 0.342, {c: WOOD_HI, rx: 0.10})
  b.box(0.56, 0.026, 0.085, 0, 0.89, 0.335, {c: WOOD_HI, rx: 0.10})
  b.box(0.56, 0.026, 0.085, 0, 0.68, 0.326, {c: WOOD_HI, rx: 0.10})
  for (const px of [-0.265, -0.088, 0.088, 0.265]) {
    b.box(0.024, 0.44, 0.085, px, 0.89, 0.335, {c: WOOD_HI, rx: 0.10})
  }
  // Protruding letters, envelopes & scrolls tucked in the pigeonholes
  b.box(0.12, 0.085, 0.095, -0.175, 0.96, 0.375, {c: CREAM, rx: 0.15, rz: 0.12})
  b.box(0.11, 0.075, 0.10, 0.0, 0.97, 0.382, {c: SKY, rx: 0.12, rz: -0.08})
  b.cyl(0.028, 0.14, 0.175, 0.97, 0.382, {n: 7, c: CREAM, rx: Math.PI / 2 + 0.18, rz: 0.2})
  b.box(0.12, 0.08, 0.095, -0.175, 0.76, 0.368, {c: CORAL, rx: 0.14, rz: -0.10})
  b.box(0.13, 0.07, 0.10, 0.0, 0.75, 0.372, {c: CREAM, rx: 0.16, rz: 0.06})
  b.box(0.11, 0.085, 0.095, 0.175, 0.76, 0.368, {c: '#f5dc78', rx: 0.12, rz: 0.14})

  // PULL-CORD TAIL curving playfully up with turned brass & coral tassel (within 0.90 m depth!)
  limb(b, [
    [0, 0.56, 0.29],
    [0.03, 0.52, 0.38],
    [0.08, 0.60, 0.43],
    [0.06, 0.71, 0.43],
  ], [0.016, 0.014, 0.013, 0.012], {n: 5, c: CORD})
  b.cyl(0.024, 0.034, 0.06, 0.735, 0.43, {r2: 0.014, n: 7, c: GOLD})
  b.cyl(0.032, 0.056, 0.06, 0.775, 0.43, {r2: 0.018, n: 7, c: CORAL})
}

export const parts = {
  body: {pivot: [0, 0, 0], build: buildBody},
  head: {pivot: [0, 0.55, 0], build: buildHead},
}
