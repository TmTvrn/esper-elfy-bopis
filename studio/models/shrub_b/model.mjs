import {loft} from 'parts'

const GREEN_A_TOP = '#3ba88b'
const GREEN_A_UNDER = '#1a5c53'
const GREEN_B_TOP = '#6ed9a6'
const GREEN_B_UNDER = '#287d68'
const ROOT_DARK = '#1b403c'

const VIOLET_DARK = '#6c3b9c'
const VIOLET_MID = '#9f63d4'
const VIOLET_TIP = '#e69ef5'

// Broad center-creased arching leaf (double-sided = 8 triangles)
const broadLeaf = (b, angle, len, arch, drop, wide, topCol, underCol) => {
  const sx = Math.sin(angle), sz = Math.cos(angle)
  const px = Math.cos(angle), pz = -Math.sin(angle)

  const root = [sx * 0.06, 0.04, sz * 0.06]
  const mx = sx * (len * 0.56)
  const my = arch
  const mz = sz * (len * 0.56)

  // Center crease trough with raised broad wings
  const mC = [mx, my - 0.05, mz]
  const mL = [mx - px * wide, my + 0.06, mz - pz * wide]
  const mR = [mx + px * wide, my + 0.06, mz + pz * wide]
  const tip = [sx * len, Math.max(0.06, arch - drop), sz * len]

  // Top sunlit surface
  b.tri(root, mC, mL, {c: topCol})
  b.tri(root, mR, mC, {c: topCol})
  b.tri(mC, tip, mL, {c: topCol})
  b.tri(mC, mR, tip, {c: topCol})

  // Shaded underside
  b.tri(root, mL, mC, {c: underCol})
  b.tri(root, mC, mR, {c: underCol})
  b.tri(mC, mL, tip, {c: underCol})
  b.tri(mC, tip, mR, {c: underCol})
}

export default b => {
  // 1. Low earthy root mound resting flat on y = 0
  b.cyl(0.22, 0.08, 0, 0.04, 0, {r2: 0.14, n: 4, c: ROOT_DARK})

  // 2. Outer ring of 5 broad creased leaves in deep emerald-teal green
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.20 + ((i % 3) - 1) * 0.06
    const len = 0.74 + (i % 2) * 0.05
    const arch = 0.44 + ((i + 1) % 3) * 0.05
    broadLeaf(b, a, len, arch, 0.14, 0.26, GREEN_A_TOP, GREEN_A_UNDER)
  }

  // 3. Inner ring of 4 taller broad creased leaves in bright spring-jade green
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.72 + ((i % 2) ? 0.05 : -0.05)
    const len = 0.58 + (i % 2) * 0.05
    const arch = 0.64 + (i % 3) * 0.05
    broadLeaf(b, a, len, arch, 0.08, 0.21, GREEN_B_TOP, GREEN_B_UNDER)
  }

  // 4. Three violet flower spikes rising asymmetrically from the heart of the bush (tallest at y = 1.25 m)
  const spikes = [
    {x:  0.02, z: -0.02, h: 1.25, r: 0.13, leanX:  0.04, leanZ: -0.04, turn: 0.2},
    {x: -0.11, z:  0.08, h: 1.04, r: 0.11, leanX: -0.16, leanZ:  0.12, turn: 0.9},
    {x:  0.12, z:  0.07, h: 0.96, r: 0.10, leanX:  0.18, leanZ:  0.10, turn: 1.5},
  ]
  for (const sp of spikes) {
    b.at(sp.x, 0, sp.z, sp.turn, () => {
      loft(b, [
        [0.08,         0.04, 0.04, 0, 0],
        [sp.h * 0.56,  sp.r, sp.r, sp.leanZ * 0.5, sp.leanX * 0.5],
        [sp.h,         0.015, 0.015, sp.leanZ, sp.leanX],
      ], {n: 4, c: [VIOLET_DARK, VIOLET_TIP]})
    })
  }
}
