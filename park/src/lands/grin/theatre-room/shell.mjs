// Grin Theatre — dark polished stone hall floor (mirrors the stage lights),
// enclosing dark timber walls & ceiling on every side (sealing all daylight),
// spilled red paper popcorn cone with gold star & 26 popped-tooth popcorn pieces,
// ticket stub, gold confetti drifts, kintsugi gold crack, and cart-wheel scuff marks.
import {Set3, T, block, tube, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, LACQUER, TOOTH, WOOD, PLEAT} from './looks.mjs'

export const ready = true

const FLOOR_DARK = {a: '#2a1a1c', b: '#120a0e', c: '#6a4842', rough: 0.14, wear: 0.25}
const FLOOR_BAND = {a: '#422a30', b: '#1d1016', c: '#946c64', rough: 0.20, wear: 0.38}
const GROUT_DARK = {a: '#140c0e', b: '#070406', c: '#24161a', wear: 0.5}
const POP_TOOTH = {...TOOTH, a: '#f5e2b8', c: '#fff8e4'}

/** Distance from (x, z) to the sweeping curved floor band from left-front to stage-center. */
function distToCurvedBand(x, z) {
  // Quadratic Bezier from (-7.8, -2.0) via (-4.2, -5.2) to (-0.8, -8.8)
  let best = 1e9
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, it = 1 - t
    const bx = it * it * -7.8 + 2 * it * t * -4.2 + t * t * -0.8
    const bz = it * it * -2.0 + 2 * it * t * -5.2 + t * t * -8.8
    const d = Math.hypot(x - bx, z - bz)
    if (d < best) best = d
  }
  return best
}

/**
 * Build the hollow crumpled red paper popcorn cone (1.0 m long, tip at x = 0, open mouth at x = 1.0,
 * mouth radius 0.21 so when placed at y = 0.21 it rests cleanly on the floor).
 */
function makePopcornConeGeo() {
  const segU = 20, segV = 14
  const nu = segU + 1, nv = segV + 1
  const outV = [], inV = [], uvs = []
  const wall = 0.008

  for (let iv = 0; iv < nv; iv++) {
    const v = iv / segV // 0 = crumpled tip, 1 = open mouth
    const x = v * 1.0
    const baseR = 0.012 + 0.205 * Math.pow(v, 0.92)
    // Crumpled paper creases strongest near the pinched tip (v < 0.45)
    const crumpleEnv = Math.max(0, 1 - v * 2.1)
    for (let iu = 0; iu < nu; iu++) {
      const u = iu / segU
      const ang = u * TAU
      const cr = (0.018 * Math.sin(ang * 4 + v * 9) + 0.010 * Math.cos(ang * 7 - v * 14)) * crumpleEnv
      // Slightly flattened underside where the paper cone rests on the floor
      const flatBot = Math.sin(ang) < -0.55 ? 0.90 : 1.0
      const rOut = Math.max(0.006, (baseR + cr) * flatBot)
      const rIn = Math.max(0.003, rOut - wall)
      const cy = Math.sin(ang), cz = Math.cos(ang)
      // Slight bend near the crumpled tip
      const bendY = -0.05 * crumpleEnv * crumpleEnv
      outV.push(x, cy * rOut + bendY, cz * rOut)
      inV.push(x, cy * rIn + bendY, cz * rIn)
      uvs.push(u, v)
    }
  }

  const pos = [], uv = []
  const pt = (arr, i) => [arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2]]
  const ut = i => [uvs[i * 2], uvs[i * 2 + 1]]
  const pushQuad = (a, b, c, d, ua, ub, uc, ud) => {
    pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    uv.push(...ua, ...ub, ...uc, ...ua, ...uc, ...ud)
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const i00 = iv * nu + iu, i10 = i00 + 1, i01 = i00 + nu, i11 = i01 + 1
      // Outer paper skin
      pushQuad(pt(outV, i00), pt(outV, i01), pt(outV, i11), pt(outV, i10), ut(i00), ut(i01), ut(i11), ut(i10))
      // Inner paper lining (visible inside the open mouth)
      pushQuad(pt(inV, i00), pt(inV, i10), pt(inV, i11), pt(inV, i01), ut(i00), ut(i10), ut(i11), ut(i01))
    }
  }
  // Close the mouth rim lip (iv = segV)
  for (let iu = 0; iu < segU; iu++) {
    const i0 = segV * nu + iu, i1 = i0 + 1
    pushQuad(pt(outV, i0), pt(inV, i0), pt(inV, i1), pt(outV, i1), ut(i0), ut(i0), ut(i1), ut(i1))
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

/**
 * Build one tiny popped-tooth popcorn piece (< 4 cm high, flat and small):
 * a plump popped ivory crown with bumpy kernel lobes and miniature twin root nubs.
 */
function makePoppedToothGeo(seed = 0) {
  const g = new T.IcosahedronGeometry(0.032, 1)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const ang = Math.atan2(z, x)
    if (y > 0) {
      // Popped tooth crown: 3-4 bumpy ivory popcorn lobes, kept flat (< 3.8 cm total height)
      const lobe = 1 + 0.28 * Math.sin(ang * 3 + seed) + 0.16 * Math.cos(ang * 5 - seed * 1.7)
      x *= 1.18 * lobe
      z *= 1.08 * lobe
      y *= 0.62 * (1 + 0.14 * Math.sin(ang * 4 + seed))
    } else {
      // Twin miniature tooth-root nubs underneath
      const root = 0.65 + 0.35 * Math.abs(Math.cos(ang + seed * 0.5))
      x *= 0.85 * root
      z *= 0.72 * root
      y *= 0.52
    }
    p.setXYZ(i, x, y, z)
  }
  g.computeVertexNormals()
  return g
}

/** Add a crisp 5-pointed antique gold star motif flush on the popcorn cone. */
function addConeStar(s, at, turn, r = 0.088) {
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5
    const b = block(r * 0.36, r * 1.15, 0.014, 0.002)
    b.translate(0, r * 0.42, 0)
    b.rotateZ(a)
    s.add('brass', b, {at, turn, ...GOLD})
  }
}

export function build() {
  const s = new Set3('shell')

  // 1. Dull dark subfloor & grout bed extending under the entire theatre + wings (y = -0.008)
  s.add('wood', block(19.6, 0.12, 18.4, 0.004), {at: [-1.1, -0.068, -8.2], ...GROUT_DARK})

  // 2. Large dark polished stone floor tiles (resin: mirrors stage lamps!) in 2-3 sizes
  //    Covers x = -10.2..8.2, z = 0.4..-9.2 with fine dull joints (0.024 m gap) and a sweeping curved tone band
  const gap = 0.024
  const tileH = 0.016
  let rowZ = 0.4
  let rowIdx = 0
  const rowDepths = [1.15, 0.85, 1.15, 0.95, 1.15, 0.85, 1.15, 1.15, 1.2]
  while (rowZ > -9.2 && rowIdx < rowDepths.length) {
    const dz = Math.min(rowDepths[rowIdx], rowZ - -9.2)
    const cz = rowZ - dz * 0.5
    let colX = -10.2
    let colIdx = 0
    // Stagger running bond across rows & mix 2-3 tile widths (0.85, 1.15, 1.45)
    const widths = rowIdx % 2 === 0 ? [1.15, 1.45, 0.85, 1.15] : [0.85, 1.15, 1.45, 1.15]
    while (colX < 8.2) {
      const dx = Math.min(widths[(colIdx + rowIdx) % widths.length], 8.2 - colX)
      const cx = colX + dx * 0.5
      // Wide curved band of slightly warmer/paler plum stone swinging left-front to stage + worn aisle tiles
      const inBand = distToCurvedBand(cx, cz) < 1.38
      const inWornPath = Math.abs(cx + 0.6) < 0.78 && cz < -3.2 && cz > -8.6 && (colIdx + rowIdx) % 2 === 0
      const look = inBand || inWornPath ? FLOOR_BAND : FLOOR_DARK
      s.add('resin', block(dx - gap, tileH, dz - gap, 0.003), {at: [cx, -tileH * 0.5, cz], ...look})
      colX += dx
      colIdx++
    }
    rowZ -= dz
    rowIdx++
  }

  // One cracked tile mended with a crisp gold kintsugi line in the mid-aisle (height < 4 mm)
  const crackPts = [
    [-1.15, 0.002, -5.35],
    [-0.88, 0.002, -5.22],
    [-0.64, 0.002, -5.30],
    [-0.35, 0.002, -5.08],
    [-0.12, 0.002, -5.16],
  ]
  s.add('brass', tube(crackPts, 0.007, {n: 5, steps: 8}), {...GOLD})

  // Faint dark cart-wheel scuff tracks curving from left wings toward the front aisle (< 2 mm high)
  for (const offset of [-0.26, 0.26]) {
    const scuff = [
      [-4.9 + offset * 0.4, 0.001, -7.4 + offset],
      [-4.1 + offset * 0.4, 0.001, -6.3 + offset],
      [-3.3 + offset * 0.4, 0.001, -5.2 + offset],
      [-2.5 + offset * 0.4, 0.001, -4.1 + offset],
    ]
    s.add('wood', tube(scuff, 0.015, {n: 4, steps: 6}), {...GROUT_DARK})
  }

  // 3. Enclosing dark timber walls & ceiling on EVERY side (closes blue daylight in B1/C1 and every view!)
  // Left wall (x = -10.5), Right wall (x = 8.2), Back wall (z = -16.8), Entrance wall behind camera (z = 0.85)
  s.add('wood', block(0.24, 8.3, 18.2, 0.01), {at: [-10.55, 4.1, -8.1], ...WOOD})
  s.add('wood', block(0.24, 8.3, 18.2, 0.01), {at: [8.25, 4.1, -8.1], ...WOOD})
  s.add('wood', block(19.2, 8.3, 0.24, 0.01), {at: [-1.15, 4.1, -16.9], ...WOOD})
  s.add('wood', block(19.2, 8.3, 0.24, 0.01), {at: [-1.15, 4.1, 0.92], ...WOOD})

  // Simple tall wall panel pilasters & continuous gold wainscoting strip at y = 1.1 m
  for (const zPil of [-14.0, -10.5, -7.0, -3.5, -0.5]) {
    s.add('wood', block(0.14, 8.1, 0.24, 0.01), {at: [-10.38, 4.05, zPil], ...WOOD})
    s.add('wood', block(0.14, 8.1, 0.24, 0.01), {at: [8.08, 4.05, zPil], ...WOOD})
  }
  s.add('brass', block(0.06, 0.075, 17.8, 0.006), {at: [-10.40, 1.10, -8.0], ...GOLD})
  s.add('brass', block(0.06, 0.075, 17.8, 0.006), {at: [8.10, 1.10, -8.0], ...GOLD})
  s.add('brass', block(18.6, 0.075, 0.06, 0.006), {at: [-1.15, 1.10, 0.78], ...GOLD})

  // Dark timber ceiling/roof above y = 7.9 + simple dark crossbeams
  s.add('wood', block(19.4, 0.24, 18.4, 0.01), {at: [-1.15, 8.05, -8.1], ...WOOD})
  for (const zBeam of [-13.5, -9.8, -6.2, -2.6]) {
    s.add('wood', block(18.8, 0.22, 0.26, 0.01), {at: [-1.15, 7.82, zBeam], ...WOOD})
  }

  // 4. Spilled red paper popcorn cone at [-2.6, 0.2, -6.6], 1.0 m long, mouth opening to the right
  //    Tip rests flat on the floor (y = 0.03), tilted slightly upward so the open round mouth sits cleanly on y = 0
  const coneRotY = -0.32
  const coneTiltZ = 0.20
  const coneOrigin = [-3.04, 0.04, -6.54]
  s.add('enamel', makePopcornConeGeo(), {at: coneOrigin, turn: [0, coneRotY, coneTiltZ], smooth: 50, ...LACQUER})
  // Crisp antique gold star proudly visible on the front-facing red cone wall
  addConeStar(s, [-2.56, 0.17, -6.255], [-0.22, coneRotY + 0.15, 0.22], 0.095)
  // Pale cream paper lip ring around the open mouth of the cone
  const mouthRing = []
  for (let i = 0; i <= 20; i++) {
    const a = (i / 20) * TAU
    const ly = Math.sin(a) * 0.214, lz = Math.cos(a) * 0.214
    const lx = 0.995
    // Rotate by coneTiltZ around Z, then coneRotY around Y
    const rx = lx * Math.cos(coneTiltZ) - ly * Math.sin(coneTiltZ)
    const ry = lx * Math.sin(coneTiltZ) + ly * Math.cos(coneTiltZ)
    const wx = coneOrigin[0] + rx * Math.cos(coneRotY) + lz * Math.sin(coneRotY)
    const wy = coneOrigin[1] + ry
    const wz = coneOrigin[2] - rx * Math.sin(coneRotY) + lz * Math.cos(coneRotY)
    mouthRing.push([wx, wy, wz])
  }
  s.add('cloth', tube(mouthRing, 0.009, {n: 6, steps: 20}), {smooth: 60, ...PLEAT})

  // 26 small flat popped-tooth popcorn pieces (< 4 cm high!) tumbling out of the cone mouth
  const toothGeos = [makePoppedToothGeo(0.3), makePoppedToothGeo(1.9), makePoppedToothGeo(3.7)]
  const spillPieces = [
    // Right inside & spilling out of the cone mouth ([-2.14, -6.84])
    [-2.22, 0.032, -6.78, 0.2, 0.4],
    [-2.14, 0.028, -6.82, 0.1, 1.5],
    [-2.06, 0.025, -6.70, -0.1, 2.7],
    [-2.04, 0.022, -6.88, 0.2, 0.9],
    [-1.96, 0.026, -6.76, 0.0, 3.8],
    [-1.92, 0.022, -6.62, 0.1, 4.9],
    [-1.88, 0.024, -6.82, -0.2, 1.2],
    [-1.84, 0.022, -6.70, 0.1, 2.4],
    [-1.82, 0.022, -6.92, 0.0, 5.5],
    [-1.78, 0.024, -6.58, -0.1, 0.6],
    [-1.75, 0.022, -6.76, 0.2, 3.1],
    [-1.72, 0.022, -6.66, 0.0, 4.2],
    [-1.68, 0.022, -6.84, -0.1, 1.8],
    [-1.64, 0.022, -6.72, 0.1, 5.1],
    [-1.60, 0.022, -6.54, 0.0, 2.2],
    [-1.56, 0.022, -6.80, 0.2, 3.6],
    [-1.52, 0.022, -6.64, -0.1, 0.8],
    [-1.98, 0.022, -6.50, 0.1, 4.5],
    [-2.15, 0.022, -6.56, 0.0, 1.1],
    [-1.86, 0.022, -6.46, -0.1, 2.9],
    [-1.70, 0.022, -6.42, 0.1, 5.8],
    // Five pieces rolled further away (including the exact issue coordinates!)
    [-3.60, 0.021, -5.60, 0.1, 0.7],
    [-2.90, 0.021, -5.00, -0.1, 2.3],
    [-1.40, 0.021, -7.00, 0.1, 4.1],
    [-2.48, 0.021, -5.55, 0.0, 3.2],
    [-1.55, 0.021, -6.05, 0.1, 5.2],
  ]
  for (let i = 0; i < spillPieces.length; i++) {
    const [px, py, pz, tilt, rot] = spillPieces[i]
    s.add('ivory', toothGeos[i % toothGeos.length], {at: [px, py, pz], turn: [tilt, rot, tilt * 0.7], smooth: 50, ...POP_TOOTH})
  }

  // 5. Small traces (< 4 cm high): crumpled cream ticket stub + two gold confetti drifts at the foot of the stage
  s.add('cloth', block(0.11, 0.004, 0.055, 0.001), {at: [-1.82, 0.003, -5.82], turn: [0, 0.62, 0], ...PLEAT})

  // Two delicate gold confetti drifts swept near the foot of the stage
  for (const [dx, dz, seed] of [
    [-3.1, -8.35, 1.1],
    [1.3, -8.35, 4.3],
  ]) {
    for (let i = 0; i < 14; i++) {
      const a = seed + i * 2.399
      const r = 0.06 + (i / 14) * 0.42
      const fx = dx + Math.cos(a) * r * 1.4
      const fz = dz + Math.sin(a) * r * 0.65
      s.add('brass', block(0.024, 0.003, 0.020, 0.0005), {at: [fx, 0.0025, fz], turn: [0, a * 1.7, 0], ...GOLD})
    }
  }

  return {group: s.finish()}
}
