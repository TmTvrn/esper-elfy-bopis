const LEAF_OUT_BASE = '#a83c24'
const LEAF_OUT_EDGE = '#f5be84'
const LEAF_OUT_KEEL = '#6e1f18'

const LEAF_IN_BASE = '#d96638'
const LEAF_IN_EDGE = '#fae0a8'
const LEAF_IN_KEEL = '#993420'

const HEART_RED = '#d62439'
const HEART_BRIGHT = '#f54257'

// Solid 3D thick fleshy V-folded agave leaf (8 tris normally, +6 tris if curled tip!)
const agaveLeaf = (b, angle, len, rise, wide, thick, topCol, edgeCol, keelCol, curl = false) => {
  const sx = Math.sin(angle), sz = Math.cos(angle)
  const px = Math.cos(angle), pz = -Math.sin(angle)

  const root = [sx * 0.05, 0.03, sz * 0.05]
  const rootBot = [sx * 0.05, 0.00, sz * 0.05]

  const mx = sx * (len * 0.56)
  const my = rise * 0.52
  const mz = sz * (len * 0.56)

  // Raised pale-edged sides, concave inner trough, thick underside keel
  const mL = [mx - px * wide, my + thick * 0.7, mz - pz * wide]
  const mR = [mx + px * wide, my + thick * 0.7, mz + pz * wide]
  const mT = [mx, my + thick * 0.1, mz] // inner trough crease
  const mB = [mx, Math.max(0.01, my - thick * 0.9), mz] // fleshy underside keel

  const tip = [sx * len, rise, sz * len]

  // Top folded trough faces (inner base -> pale-edged sides)
  b.tri(root, mT, mL, {c: topCol})
  b.tri(root, mR, mT, {c: topCol})
  // Bottom thick keel faces
  b.tri(rootBot, mL, mB, {c: keelCol})
  b.tri(rootBot, mB, mR, {c: keelCol})

  if (curl) {
    // One graceful curled tip that bends backward/downward at the end!
    const tipMid = [sx * (len * 0.88), rise * 1.06, sz * (len * 0.88)]
    const cL = [tipMid[0] - px * (wide * 0.45), tipMid[1], tipMid[2] - pz * (wide * 0.45)]
    const cR = [tipMid[0] + px * (wide * 0.45), tipMid[1], tipMid[2] + pz * (wide * 0.45)]
    const curled = [sx * (len * 1.04), rise * 0.74, sz * (len * 1.04)]
    // Mid -> curl bend (pale edge highlight!)
    b.tri(mT, cL, mL, {c: edgeCol})
    b.tri(mT, mR, cR, {c: edgeCol})
    b.tri(mT, cR, cL, {c: topCol})
    b.tri(mB, mL, cL, {c: keelCol})
    b.tri(mB, cR, mR, {c: keelCol})
    // Curled-over tip
    b.tri(cL, curled, cR, {c: edgeCol})
    b.tri(cR, curled, cL, {c: keelCol})
  } else {
    // Tapered pale-edged tip (4 tris: 2 top with pale edge, 2 bottom keel)
    b.tri(mT, tip, mL, {c: edgeCol})
    b.tri(mT, mR, tip, {c: edgeCol})
    b.tri(mB, mL, tip, {c: keelCol})
    b.tri(mB, tip, mR, {c: keelCol})
  }
}

export default b => {
  // 1. Outer ring of 6 broad thick folded agave leaves spreading low & wide
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.15 + ((i % 3) - 1) * 0.05
    const len = 0.48 + (i % 2) * 0.04
    const rise = 0.22 + ((i + 1) % 3) * 0.03
    agaveLeaf(b, a, len, rise, 0.115, 0.055, LEAF_OUT_BASE, LEAF_OUT_EDGE, LEAF_OUT_KEEL, false)
  }

  // 2. Inner ring of 5 taller upright thick folded leaves (twisted against outer ring; leaf 0 has the curled tip!)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.65 + ((i % 2) ? 0.04 : -0.04)
    const len = 0.36 + (i === 0 ? 0.07 : (i % 2) * 0.03)
    const rise = 0.42 + (i === 0 ? 0.06 : (i % 3) * 0.025)
    agaveLeaf(b, a, len, rise, 0.095, 0.048, LEAF_IN_BASE, LEAF_IN_EDGE, LEAF_IN_KEEL, i === 0)
  }

  // 3. Red heart bud nestled tightly in the center of the rosette
  b.cyl(0.085, 0.24, 0, 0.13, 0, {r2: 0.015, n: 5, c: [HEART_RED, HEART_BRIGHT]})
  b.cyl(0.055, 0.18, 0.03, 0.11, -0.02, {r2: 0.01, n: 4, rz: -0.22, c: HEART_BRIGHT})
}
