import {limb} from 'parts'

const BASE = '#633c78'
const BASE_HI = '#84549c'
const BAMBOO = '#e0ab4f'
const BAMBOO_DARK = '#b5802d'
const CORAL = '#f26d7d'
const GOLD = '#f5c542'
const TEAL = '#2fb5b8'
const TANGERINE = '#f28b44'
const CREAM = '#fcf7eb'
const WHITE = '#ffffff'
const PUPIL = '#1f2233'
const IRIS_F = '#237a8c'
const IRIS_B = '#c44569'
const RIB_EDGE = '#d49a3b'

function kiteBow(b, x, y, z, rz, c1, c2) {
  b.at(x, y, z, 0, () => {
    b.box(0.016, 0.010, 0.005, -0.010, 0, 0, {c: c1, rz: rz + 0.25})
    b.box(0.016, 0.010, 0.005, 0.010, 0, 0, {c: c1, rz: rz - 0.25})
    b.box(0.007, 0.007, 0.007, 0, 0, 0, {c: c2, rz})
  })
}

function fishFace(b, zSign, irisCol) {
  const z = zSign * 0.013
  b.at(0.036, 0.178, z, 0, () => {
    b.cyl(0.013, 0.005, 0, 0, 0, {n: 8, c: WHITE, rx: Math.PI / 2})
    b.cyl(0.0085, 0.006, 0.002, 0, zSign * 0.001, {n: 8, c: irisCol, rx: Math.PI / 2})
    b.cyl(0.005, 0.007, 0.003, 0, zSign * 0.0015, {n: 6, c: PUPIL, rx: Math.PI / 2})
    b.box(0.0035, 0.0035, 0.002, 0.000, 0.004, zSign * 0.004, {c: WHITE})
    // Cute little fish smile & rosy cheek near the nose
    b.box(0.014, 0.0035, 0.004, 0.022, -0.015, -zSign * 0.002, {c: PUPIL, rz: 0.28})
    b.box(0.008, 0.005, 0.003, 0.006, -0.012, -zSign * 0.001, {c: '#ff96a8'})
  })
}

// Helper to emit a solid double-sided triangular prism (sail panel with real thickness)
function thickQuadTri(b, p0, p1, p2, z0, z1, c) {
  const f0 = [p0[0], p0[1], z0], f1 = [p1[0], p1[1], z0], f2 = [p2[0], p2[1], z0]
  const b0 = [p0[0], p0[1], z1], b1 = [p1[0], p1[1], z1], b2 = [p2[0], p2[1], z1]
  // Front face (-z normal since z0 < z1)
  b.tri(f0, f2, f1, {c})
  // Back face (+z normal)
  b.tri(b0, b1, b2, {c})
  // Outer rim edge between p1 and p2 (outward-facing normal)
  b.tri(f1, b2, f2, {c})
  b.tri(f1, b1, b2, {c})
}

export default b => {
  // === STEPPED PLUM WOODEN DISPLAY STAND (floor at y = 0.00) ===
  b.cyl(0.044, 0.012, 0.010, 0.006, 0, {n: 12, c: BASE})
  b.cyl(0.036, 0.008, 0.010, 0.015, 0, {n: 12, c: BASE_HI})
  b.cyl(0.012, 0.008, 0.010, 0.022, 0, {n: 8, c: BAMBOO_DARK})
  // Bamboo display rod
  b.cyl(0.0045, 0.092, 0.010, 0.068, 0, {n: 6, c: BAMBOO})

  // === KITE-FISH SAIL WITH THICKNESS & TWO COLORS ON EACH SIDE ===
  // Center, Nose (+x), Top (+y), Tail (-x), Bottom (-y)
  const C = [0.010, 0.172]
  const N = [0.098, 0.172]
  const T = [0.010, 0.244]
  const K = [-0.064, 0.172]
  const B = [0.010, 0.100]

  // Front half (-z side: z = -0.011 to 0.000) — Coral & Gold checkered!
  thickQuadTri(b, C, N, T, -0.011, 0.000, CORAL)
  thickQuadTri(b, C, T, K, -0.011, 0.000, GOLD)
  thickQuadTri(b, C, K, B, -0.011, 0.000, CORAL)
  thickQuadTri(b, C, B, N, -0.011, 0.000, GOLD)

  // Back half (+z side: z = 0.000 to +0.011) — Teal & Tangerine checkered!
  thickQuadTri(b, C, N, T, 0.000, 0.011, TEAL)
  thickQuadTri(b, C, T, K, 0.000, 0.011, TANGERINE)
  thickQuadTri(b, C, K, B, 0.000, 0.011, TEAL)
  thickQuadTri(b, C, B, N, 0.000, 0.011, TANGERINE)

  // === BENT BAMBOO RIBS ON BOTH SIDES ===
  for (const s of [-1, 1]) {
    // Vertical arched rib (top to bottom)
    limb(b, [
      [0.010, 0.246, s * 0.004],
      [0.010, 0.208, s * 0.013],
      [0.010, 0.172, s * 0.015],
      [0.010, 0.136, s * 0.013],
      [0.010, 0.098, s * 0.004],
    ], [0.0028, 0.0034, 0.0038, 0.0034, 0.0028], {n: 4, c: BAMBOO})
    // Horizontal arched rib (nose to tail)
    limb(b, [
      [0.100, 0.172, s * 0.004],
      [0.054, 0.172, s * 0.013],
      [0.010, 0.172, s * 0.015],
      [-0.028, 0.172, s * 0.012],
      [-0.066, 0.172, s * 0.004],
    ], [0.0028, 0.0034, 0.0038, 0.0034, 0.0028], {n: 4, c: BAMBOO})
  }
  // Center bamboo cross-hub & tip caps
  b.box(0.011, 0.011, 0.032, 0.010, 0.172, 0, {c: BAMBOO_DARK})
  b.box(0.008, 0.008, 0.012, 0.100, 0.172, 0, {c: RIB_EDGE})
  b.box(0.008, 0.008, 0.012, 0.010, 0.246, 0, {c: RIB_EDGE})

  // === A FACE ON BOTH SIDES ===
  fishFace(b, -1, IRIS_F)
  fishFace(b, 1, IRIS_B)

  // === FORKED FISH TAIL FIN ===
  b.box(0.036, 0.014, 0.008, -0.076, 0.190, 0, {c: CREAM, rz: -0.68})
  b.box(0.036, 0.014, 0.008, -0.076, 0.154, 0, {c: CREAM, rz: 0.68})

  // === FLOWING KITE TAIL STRING WITH FOUR COLORFUL BOWS ===
  limb(b, [
    [-0.068, 0.172, 0.000],
    [-0.100, 0.136, -0.006],
    [-0.114, 0.100, 0.006],
    [-0.100, 0.066, -0.004],
    [-0.114, 0.034, 0.004],
  ], [0.0022, 0.0022, 0.0022, 0.0022, 0.0020], {n: 4, c: CREAM})

  kiteBow(b, -0.098, 0.136, -0.006, 0.55, CORAL, GOLD)
  kiteBow(b, -0.114, 0.102, 0.006, -0.35, TEAL, CREAM)
  kiteBow(b, -0.102, 0.068, -0.004, 0.45, GOLD, CORAL)
  kiteBow(b, -0.112, 0.036, 0.004, -0.45, TANGERINE, BASE_HI)
}
