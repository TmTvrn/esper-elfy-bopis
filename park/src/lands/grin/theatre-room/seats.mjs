// Grin Theatre — foreground velvet theatre chairs (exported as reusable chair()),
// fringed velvet stool with 3-lens opera glasses, barrel table with glowing 5-finger golden hand,
// and two seated blue-crystal guests seen from behind.
import {Set3, T, block, turned, tube, ball, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, VELVET} from './looks.mjs'
import {addCrystalGuest, addBarrelAndHand, addStoolAndOperaGlasses} from './seats/props.mjs'

export const ready = true

/**
 * Sample points along the rounded arched backrest frame of one theatre chair (in local chair space).
 * Local origin is on the floor under the center of the chair; front faces -z (toward the stage),
 * back faces +z (toward the camera). Top of backrest sits at y = 1.15.
 */
function backArchPoints(rx = 0.34, yBase = 0.48, yArchCenter = 0.80, ry = 0.35, segs = 22) {
  const pts = []
  // Right vertical post up to arch start
  pts.push([rx, yBase, 0.22])
  pts.push([rx, yArchCenter - 0.04, 0.22])
  // Smooth semicircular/oval arch over the top (angle 0 -> PI)
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * PI
    const x = Math.cos(a) * rx
    const y = yArchCenter + Math.sin(a) * ry
    // Slight ergonomic recline backward toward the top
    const z = 0.22 + 0.03 * Math.sin(a)
    pts.push([x, y, z])
  }
  // Left vertical post down to base
  pts.push([-rx, yArchCenter - 0.04, 0.22])
  pts.push([-rx, yBase, 0.22])
  return pts
}

/**
 * Build one plush rounded arched backrest velvet pad (solid front & back, smooth: 80).
 */
function makeBackPadGeo(rx = 0.31, yBase = 0.50, yArchCenter = 0.80, ry = 0.32) {
  const cols = 16, rows = 12
  const nx = cols + 1, ny = rows + 1
  const front = new Float32Array(nx * ny * 3)
  const back = new Float32Array(nx * ny * 3)
  const uvs = new Float32Array(nx * ny * 2)

  for (let iy = 0; iy < ny; iy++) {
    const v = iy / rows // 0 = bottom of backrest, 1 = top arch crest
    const y = yBase + (yArchCenter + ry - yBase) * v
    // Half-width follows the arched frame curve
    let hw = rx
    if (y > yArchCenter) {
      const dy = Math.min(0.995, (y - yArchCenter) / ry)
      hw = rx * Math.sqrt(Math.max(0.01, 1 - dy * dy))
    }
    const zCurve = 0.22 + 0.03 * Math.max(0, (y - yArchCenter) / ry)
    for (let ix = 0; ix < nx; ix++) {
      const u = ix / cols // 0..1 across width
      const su = (u - 0.5) * 2 // -1..1
      const x = su * hw
      // Plump pillow dome bulge on BOTH back (+z) and front (-z) faces
      const dome = Math.sqrt(Math.max(0, 1 - su * su * 0.92)) * Math.sin(Math.max(0.04, Math.min(0.96, v)) * PI)
      const thick = 0.035 + 0.055 * Math.pow(Math.max(0, dome), 0.72)
      const idx = iy * nx + ix
      back[idx * 3] = x
      back[idx * 3 + 1] = y
      back[idx * 3 + 2] = zCurve + thick
      front[idx * 3] = x
      front[idx * 3 + 1] = y
      front[idx * 3 + 2] = zCurve - thick * 0.85
      uvs[idx * 2] = u
      uvs[idx * 2 + 1] = v
    }
  }

  const pos = [], uv = []
  const pushTri = (a, b, c, ua, ub, uc) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1])
  }
  const fp = i => [front[i * 3], front[i * 3 + 1], front[i * 3 + 2]]
  const bp = i => [back[i * 3], back[i * 3 + 1], back[i * 3 + 2]]
  const fu = i => [uvs[i * 2], uvs[i * 2 + 1]]

  for (let iy = 0; iy < rows; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const i00 = iy * nx + ix, i10 = i00 + 1, i01 = i00 + nx, i11 = i01 + 1
      // Back (+z) faces camera
      pushTri(bp(i00), bp(i10), bp(i11), fu(i00), fu(i10), fu(i11))
      pushTri(bp(i00), bp(i11), bp(i01), fu(i00), fu(i11), fu(i01))
      // Front (-z) faces stage
      pushTri(fp(i00), fp(i11), fp(i10), fu(i00), fu(i11), fu(i10))
      pushTri(fp(i00), fp(i01), fp(i11), fu(i00), fu(i01), fu(i11))
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

const BACK_PAD_GEO = makeBackPadGeo()

/**
 * Add one ornate Grin Theatre velvet chair at `[x, y, z]` rotated around Y by `turn`.
 * Exported so the lead can place all 32 chairs in the hall with the same call!
 * - Rounded velvet pad inside a thick carved gold frame (top y = 1.15)
 * - Bright rubbed gold crown where hands grab the top
 * - Row of 24 real domed brass upholstery studs
 * - Curved armrests, folding velvet seat on brass hinge brackets, curved cabriole legs
 */
export function chair(s, [x, y, z], turn = 0, plain = false) {
  const c = Math.cos(turn), sn = Math.sin(turn)
  const W = (lx, ly, lz) => [x + lx * c + lz * sn, y + ly, z - lx * sn + lz * c]
  const ptsW = list => list.map(([lx, ly, lz]) => W(lx, ly, lz))

  // 1. Continuous carved antique gold arched backrest frame (top reaches y = 1.15, no color step)
  const archPts = backArchPoints(0.34, 0.45, 0.78, 0.34, 20)
  s.add('brass', tube(ptsW(archPts), 0.048, {n: plain ? 7 : 9, steps: plain ? 18 : 28}), {smooth: 60, ...GOLD})
  // Inner decorative stepped gold bead molding
  const innerArch = backArchPoints(0.295, 0.48, 0.78, 0.295, 18)
  s.add('brass', tube(ptsW(innerArch), 0.018, {n: plain ? 4 : 6, steps: plain ? 14 : 24}), {smooth: 60, ...GOLD})

  // 2. Plump rounded crimson velvet backrest pad (smooth: 80)
  s.add('velvet', BACK_PAD_GEO, {at: [x, y, z], turn: [0, turn, 0], smooth: 80, ...VELVET})

  // 3. Row of 24 real domed round brass upholstery studs around the velvet back perimeter (uniform size)
  const nStuds = 24
  for (let i = 0; i < nStuds; i++) {
    // 3 studs up left side, 18 around top arch, 3 down right side
    let lx, ly, lz
    if (i < 3) {
      lx = -0.285
      ly = 0.54 + i * 0.085
      lz = 0.268
    } else if (i >= nStuds - 3) {
      lx = 0.285
      ly = 0.54 + (nStuds - 1 - i) * 0.085
      lz = 0.268
    } else {
      const t = (i - 3) / (nStuds - 7)
      const a = PI - t * PI
      lx = Math.cos(a) * 0.285
      ly = 0.78 + Math.sin(a) * 0.285
      lz = 0.268 + 0.03 * Math.sin(a)
    }
    s.add('brass', ball(0.0145, plain ? 0 : 1), {at: W(lx, ly, lz), ...GOLD})
  }

  // 4. Curved brass armrests + side posts + folding velvet seat cushion on brass hinge brackets
  for (const side of [-1, 1]) {
    // Curved armrest from backrest post forward to front leg post
    const armPts = ptsW([
      [side * 0.34, 0.66, 0.22],
      [side * 0.36, 0.65, 0.02],
      [side * 0.35, 0.63, -0.22],
      [side * 0.33, 0.44, -0.24],
    ])
    s.add('brass', tube(armPts, 0.028, {n: 7, steps: 10}), {smooth: 60, ...GOLD})
    // Armrest cap knob
    s.add('brass', ball(0.034, 1), {at: W(side * 0.35, 0.65, 0.22), ...GOLD})
    // Folding seat side hinge bracket (DARK_GOLD)
    s.add('brass', block(0.035, 0.08, 0.14, 0.008), {
      at: W(side * 0.31, 0.42, 0.14),
      turn: [0, turn, 0],
      ...DARK_GOLD,
    })

    // Curved cabriole rear & front legs down to y = 0
    const rearLeg = ptsW([
      [side * 0.34, 0.46, 0.22],
      [side * 0.36, 0.24, 0.27],
      [side * 0.34, 0.02, 0.24],
    ])
    const frontLeg = ptsW([
      [side * 0.33, 0.45, -0.24],
      [side * 0.35, 0.23, -0.28],
      [side * 0.33, 0.02, -0.24],
    ])
    s.add('brass', tube(rearLeg, 0.026, {n: 7, steps: 6}), {smooth: 60, ...GOLD})
    s.add('brass', tube(frontLeg, 0.026, {n: 7, steps: 6}), {smooth: 60, ...GOLD})
    s.add('brass', ball(0.030, 1), {at: W(side * 0.34, 0.02, 0.24), ...GOLD})
    s.add('brass', ball(0.030, 1), {at: W(side * 0.33, 0.02, -0.24), ...GOLD})
  }

  // Folding crimson velvet seat cushion (slightly tilted upward toward the back, ready to fold)
  s.add('velvet', block(0.58, 0.18, 0.46, 0.045), {
    at: W(0, 0.465, -0.02),
    turn: [0.06, turn, 0],
    smooth: 80,
    ...VELVET,
  })
  // Brass front seat rail under cushion
  s.add('brass', tube(ptsW([[-0.32, 0.38, -0.23], [0.32, 0.38, -0.23]]), 0.020, {n: 6, steps: 2}), {
    smooth: 60,
    ...GOLD,
  })
}

/** The other chairs of the house, row by row. Rows stand on steps (house.mjs), wheelchair places stay free. */
const ROWS = [[-4, 0], [-2.5, 0.15], [-1, 0.3], [0.5, 0.45]]

export function build() {
  const s = new Set3('seats')

  // 1. Foreground theatre chairs seen from behind
  chair(s, [-2.9, 0, -3.9], 0.12)
  chair(s, [-3.7, 0, -3.9], 0.14)
  chair(s, [0.86, 0.15, -2.4], -0.1)
  chair(s, [1.72, 0.15, -2.42], -0.16)
  ROWS.forEach(([z, y], row) => {
    for (const side of [-1, 1])
      for (let i = 0; i < 4; i++) {
        if ((row === 1 && side > 0 && i < 2) || (row === 0 && (side > 0 ? i < 3 : i < 2)) || (row === 3 && side < 0 && !i)) continue
        chair(s, [-1 + side * (1.9 + 0.8 * i), y, z], 0, true)
      }
  })

  // 2. Fringed velvet stool with 3-lens opera glasses at [-2.29, 0, -3.8], top y = 0.66
  addStoolAndOperaGlasses(s, [-2.2, 0, -4.05])

  // 3. Barrel table with softly glowing 5-finger golden hand at [-5.1, 0, -7.4]
  addBarrelAndHand(s, [-5.1, 0, -7.4])

  // 4. Two seated blue-crystal guests seen from behind
  addCrystalGuest(s, {shouldersAt: [0.96, 1.23, -2.75], tipY: 1.93, turnY: -0.16, scale: 1.0, seed: 0.4})
  addCrystalGuest(s, {shouldersAt: [2.0, 1.2, -2.75], tipY: 1.88, turnY: -0.28, scale: 0.90, seed: 2.1})

  return {group: s.finish()}
}
