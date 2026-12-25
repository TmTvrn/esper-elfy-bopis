// Procedural geometry builders for Grin Theatre's stage:
// carved front fields (faceted red gems, gold bezels, wavy stems & leaves),
// 5 horizontal ribbed-cage brass footlights, and the waisted harlequin drum.
import {T, PI, TAU, turned, tube, ball, ring, block, leaf} from '../../../../style/pbr/kit.mjs'

/**
 * Build one faceted red cut gem + its raised cast-gold diamond bezel frame (local origin at field center).
 */
export function buildDiamondField({w = 0.28, h = 0.36} = {}) {
  // Crisp faceted cut ruby gem (octahedron cut with flat front table)
  const gem = new T.OctahedronGeometry(1, 0)
  gem.scale(w * 0.48, h * 0.48, 0.065)

  // Raised cast-gold diamond bezel framing the gem
  const hw = w * 0.58
  const hh = h * 0.58
  const bezelPts = [
    [0, hh, 0.025],
    [hw, 0, 0.025],
    [0, -hh, 0.025],
    [-hw, 0, 0.025],
    [0, hh, 0.025],
  ]
  const bezel = tube(bezelPts, 0.026, {n: 6, steps: 12, straight: true})
  return {gem, bezel}
}

/**
 * Build the wavy arched gold stem and a pair/cluster of carved gold leaves spanning one field
 * between two neighboring diamonds (span = width between diamond centers, local origin at field center).
 */
export function buildCarvedLeaves(span = 1.48) {
  const gold = []
  const half = span * 0.42

  // Graceful double-arch wavy stem sweeping from lower left over the crest to lower right
  const stemPts = [
    [-half, -0.17, 0.024],
    [-half * 0.55, 0.06, 0.028],
    [-half * 0.14, 0.14, 0.032],
    [0, 0.04, 0.034],
    [half * 0.14, 0.14, 0.032],
    [half * 0.55, 0.06, 0.028],
    [half, -0.17, 0.024],
  ]
  gold.push(tube(stemPts, 0.022, {n: 6, steps: 18}))

  // Secondary lower scroll curl hugging the bottom molding
  const subLeft = [
    [-half * 0.72, -0.15, 0.024],
    [-half * 0.45, -0.04, 0.028],
    [-half * 0.28, -0.10, 0.026],
  ]
  const subRight = [
    [half * 0.72, -0.15, 0.024],
    [half * 0.45, -0.04, 0.028],
    [half * 0.28, -0.10, 0.026],
  ]
  gold.push(tube(subLeft, 0.016, {n: 5, steps: 8}))
  gold.push(tube(subRight, 0.016, {n: 5, steps: 8}))

  // Pair of carved gold leaves (plus a small center bud) blossoming at the center of the wavy stem
  const leaves = [
    {long: 0.28, wide: 0.13, rz: 0.85, ox: -0.04, oy: 0.04},
    {long: 0.28, wide: 0.13, rz: -0.85, ox: 0.04, oy: 0.04},
    {long: 0.22, wide: 0.10, rz: 2.35, ox: -0.03, oy: -0.02},
    {long: 0.22, wide: 0.10, rz: -2.35, ox: 0.03, oy: -0.02},
  ]
  for (const lf of leaves) {
    const g = leaf(lf.long, lf.wide, 0.24, 5)
    // leaf() lies in XZ along +Z; rotate so it lies flat on the XY stage front facing +Z
    g.rotateX(-PI / 2)
    g.rotateZ(lf.rz)
    g.translate(lf.ox, lf.oy, 0.045)
    gold.push(g)
  }

  // Central carved gold rosette boss
  const boss = ball(0.044, 0)
  boss.scale(1.0, 1.0, 0.65)
  boss.translate(0, 0.02, 0.048)
  gold.push(boss)

  return gold
}

/**
 * Build one horizontal barrel-shaped brass footlight lying on its side:
 * round brass shell with rolled rim, 3x4 ribbed brass cage over a thick curved glass front,
 * warm glowing lamp core behind it, and scrolled side ears/feet.
 * Local origin at bulb center (0, 0, 0), facing +Z, tilted slightly upward.
 */
export function buildFootlight({w = 0.64, r = 0.205} = {}) {
  const gold = []
  const dark = []
  const hw = w * 0.5

  // 1. Horizontal cylindrical/barrel brass hood shell (closed back, open front facing +Z)
  // CylinderGeometry axis is +Y; rotateZ(PI/2) puts axis along X!
  const shell = new T.CylinderGeometry(r * 1.04, r * 1.04, w, 16, 1, false, PI * 0.42, PI * 1.16)
  shell.rotateZ(PI / 2)
  gold.push(shell)

  // End caps closing left & right ends of the barrel
  for (const sgn of [-1, 1]) {
    const cap = ball(r * 1.02, 1)
    cap.scale(0.32, 1.0, 1.0)
    cap.translate(sgn * hw, 0, 0)
    gold.push(cap)

    // Small decorative scrolled ear/mounting bracket on each end
    const ear = ring(0.068, 0.018, {n: 10, m: 5})
    ear.rotateY(PI / 2)
    ear.translate(sgn * (hw + 0.055), -0.05, 0.04)
    gold.push(ear)

    // Mounting foot resting cleanly on the stage deck (y = -0.18)
    const foot = block(0.08, 0.06, 0.24, 0.012)
    foot.translate(sgn * (hw - 0.04), -r + 0.02, 0.02)
    dark.push(foot)
  }

  // 2. Thick rolled brass rim framing the curved front opening
  const rimPts = []
  const steps = 20
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * TAU
    const c = Math.cos(th)
    const s = Math.sin(th)
    // Super-ellipse / rounded rectangle rim hugging the front of the barrel
    const rx = Math.sign(c) * Math.pow(Math.abs(c), 0.72) * (hw * 0.96)
    const ry = Math.sign(s) * Math.pow(Math.abs(s), 0.78) * (r * 0.94)
    const rz = Math.sqrt(Math.max(0.02, 1 - (ry / (r * 1.05)) ** 2)) * (r * 0.92)
    rimPts.push([rx, ry, rz])
  }
  gold.push(tube(rimPts, 0.036, {n: 8, steps: 24, closed: true}))

  // 3. Ribbed brass cage: 2 horizontal curved bars + 3 vertical curved ribs => 3 x 4 glass panes!
  // 2 horizontal bars (dividing height into 3 rows)
  for (const fracY of [-0.33, 0.33]) {
    const y = fracY * r * 0.92
    const zBase = Math.sqrt(Math.max(0.02, 1 - (y / (r * 1.04)) ** 2)) * (r * 1.04)
    const hPts = []
    for (let i = 0; i <= 8; i++) {
      const u = (i / 8) * 2 - 1 // -1..+1
      const x = u * hw * 0.94
      const bulge = Math.cos(u * PI * 0.45) * 0.048
      hPts.push([x, y, zBase + bulge])
    }
    gold.push(tube(hPts, 0.016, {n: 6, steps: 10}))
  }

  // 3 vertical curved ribs (dividing width into 4 columns)
  for (const fracX of [-0.48, 0.0, 0.48]) {
    const x = fracX * hw * 0.94
    const bulge = Math.cos(fracX * PI * 0.45) * 0.048
    const vPts = []
    for (let i = 0; i <= 8; i++) {
      const u = (i / 8) * 2 - 1
      const a = u * PI * 0.42
      const y = Math.sin(a) * r * 0.94
      const z = Math.cos(a) * r * 1.04 + bulge
      vPts.push([x, y, z])
    }
    gold.push(tube(vPts, 0.016, {n: 6, steps: 10}))
  }

  // 4. Warm glowing lamp core inside the barrel
  const lampCore = new T.CylinderGeometry(r * 0.84, r * 0.84, w * 0.88, 16, 1)
  lampCore.rotateZ(PI / 2)
  lampCore.scale(1.0, 0.92, 0.92)

  // 5. Thick curved glass lens sitting right behind the brass rib cage
  const glassFront = new T.CylinderGeometry(r * 0.97, r * 0.97, w * 0.94, 16, 1, true, -PI * 0.42, PI * 0.84)
  glassFront.rotateZ(PI / 2)

  return {gold, dark, lampCore, glassFront}
}

/**
 * Build the waisted barrel drum at local origin (bottom y = 0, height = 1.05 m):
 * alternating violet & cream triangles around the waisted barrel (with a lived-in dent),
 * cast-gold hoops and tension cords, and a pale turquoise skin on top.
 */
export function buildStageDrum({height = 1.05, rEnd = 0.25, rWaist = 0.215, segs = 12} = {}) {
  const violet = []
  const cream = []
  const gold = []

  // Helper: evaluate point on the waisted barrel with a subtle lived-in dent on the front-right
  const drumPt = (v, th, rOff = 0) => {
    const waist = Math.sin(v * PI)
    let r = rEnd - (rEnd - rWaist) * waist + rOff
    // Lived-in dent around th ≈ 1.15 (front-right), v ≈ 0.52
    const dTh = Math.atan2(Math.sin(th - 1.15), Math.cos(th - 1.15))
    const dV = (v - 0.52) / 0.22
    const dent = Math.exp(-(dTh * dTh * 4.5 + dV * dV * 2.5)) * 0.036
    r -= dent
    return [Math.cos(th) * r, v * (height * 0.78) + 0.04, Math.sin(th) * r]
  }

  // Build alternating violet (point-up) and cream (point-down) triangular panels around the barrel
  const buildHarlequinPanels = isViolet => {
    const pos = []
    const idx = []
    const rows = 5
    for (let k = 0; k < segs; k++) {
      const th0 = (k / segs) * TAU
      const th1 = ((k + 1) / segs) * TAU
      const thMid = (th0 + th1) * 0.5

      // Subdivide each triangle into `rows` horizontal strips so it hugs the waisted barrel & dent cleanly
      const base = pos.length / 3
      for (let i = 0; i <= rows; i++) {
        const v = i / rows
        // For violet: wide at bottom (v=0), apex at top (v=1); for cream: wide at top (v=1), apex at bottom (v=0)
        const span = isViolet ? 1 - v : v
        const aL = thMid - (thMid - th0) * span
        const aR = thMid + (th1 - thMid) * span
        pos.push(...drumPt(v, aL))
        pos.push(...drumPt(v, aR))
      }
      for (let i = 0; i < rows; i++) {
        const a = base + i * 2
        const b = base + i * 2 + 1
        const c = base + (i + 1) * 2 + 1
        const d = base + (i + 1) * 2
        // Winding: +v (+Y) × +th (clockwise from above) -> (a, d, c) and (a, c, b) = OUTWARD!
        idx.push(a, d, c, a, c, b)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }

  violet.push(buildHarlequinPanels(true))
  cream.push(buildHarlequinPanels(false))

  // Domed violet upper collar cap (y = 0.84..1.00) matching target.webp
  const cap = turned([
    [rEnd * 1.02, 0.82],
    [rEnd * 0.96, 0.89],
    [rEnd * 0.80, 0.96],
    [rEnd * 0.58, 1.00],
    [0, 1.00],
  ], 16)
  violet.push(cap)

  // Pale turquoise drum skin on top (y = 0.99..1.05)
  const skin = turned([
    [rEnd * 0.58, 0.99],
    [rEnd * 0.62, 1.025],
    [rEnd * 0.52, 1.05],
    [0, 1.045],
  ], 16)

  // Cast-gold hoops at bottom (y = 0.05) and upper rim (y = 0.83) + rivets + zigzag tension cords
  for (const [hy, hr] of [[0.05, rEnd * 1.04], [0.83, rEnd * 1.05]]) {
    const hoop = ring(hr, 0.028, {n: 20, m: 6})
    hoop.rotateX(PI / 2)
    hoop.translate(0, hy, 0)
    gold.push(hoop)

    for (let k = 0; k < 10; k++) {
      const th = (k / 10) * TAU
      const stud = ball(0.016, 0)
      stud.translate(Math.cos(th) * (hr + 0.024), hy, Math.sin(th) * (hr + 0.024))
      gold.push(stud)
    }
  }

  // Tension cords lacing along the triangle seams between bottom and top hoops
  for (let k = 0; k < segs; k++) {
    const th0 = (k / segs) * TAU
    const th1 = ((k + 0.5) / segs) * TAU
    gold.push(tube([drumPt(0.02, th0, 0.012), drumPt(0.50, (th0 + th1) * 0.5, 0.012), drumPt(0.98, th1, 0.012)], 0.008, {n: 4, steps: 6}))
  }

  return {violet, cream, gold, skin}
}
