import {loft, limb} from 'parts'

const BARK_DARK = '#6b4232'
const BARK_RING = '#b87f60'

const LEAF_ROSE = '#eb7fa3'
const LEAF_ROSE_TIP = '#f5b3c4'
const LEAF_PEACH = '#f29e83'
const LEAF_PEACH_TIP = '#fad2b4'
const LEAF_UNDER = '#7d3b59'

const GOLD_BRIGHT = '#fae06b'
const GOLD_MID = '#e6b235'
const GOLD_DARK = '#b87c1a'
const STEM_DARK = '#593326'

// Broad V-folded parasol leaf radiating in a star (8 tris double-sided)
const parasolLeaf = (b, hub, angle, len, arch, drop, wide, topCol, tipCol) => {
  const sx = Math.sin(angle), sz = Math.cos(angle)
  const px = Math.cos(angle), pz = -Math.sin(angle)
  const [hx, hy, hz] = hub

  const mx = hx + sx * (len * 0.54)
  const my = hy + arch
  const mz = hz + sz * (len * 0.54)
  const mC = [mx, my + 0.14, mz]
  const mL = [mx - px * wide, my - 0.10, mz - pz * wide]
  const mR = [mx + px * wide, my - 0.10, mz + pz * wide]
  const tip = [hx + sx * len, hy - drop, hz + sz * len]

  // Top sunlit folded faces
  b.tri(hub, mC, mL, {c: topCol})
  b.tri(hub, mR, mC, {c: topCol})
  b.tri(mC, tip, mL, {c: tipCol})
  b.tri(mC, mR, tip, {c: tipCol})

  // Deep rose-plum shaded underside
  b.tri(hub, mL, mC, {c: LEAF_UNDER})
  b.tri(hub, mC, mR, {c: LEAF_UNDER})
  b.tri(mC, mL, tip, {c: LEAF_UNDER})
  b.tri(mC, tip, mR, {c: LEAF_UNDER})
}

export default b => {
  // 1. Leaning ringed trunk thickened at a flat y = 0 foot
  loft(b, [
    [0.00, 0.36, 0.34,  0.00,  0.00],
    [0.55, 0.23, 0.22, -0.02,  0.05],
    [1.15, 0.27, 0.25, -0.05,  0.11], // ring 1
    [1.80, 0.19, 0.19, -0.08,  0.19],
    [2.45, 0.24, 0.23, -0.11,  0.27], // ring 2
    [3.15, 0.17, 0.17, -0.14,  0.34],
    [3.85, 0.21, 0.20, -0.17,  0.39], // ring 3
    [4.65, 0.15, 0.15, -0.18,  0.42],
    [4.98, 0.22, 0.22, -0.18,  0.42], // flared crown collar
  ], {n: 5, c: [BARK_DARK, BARK_RING]})

  const hub = [0.42, 4.96, -0.18]

  // 2. Faceted golden crown hub at the center of the parasol star (reaches y = 5.31 m)
  loft(b, [
    [4.92, 0.24, 0.24, -0.18, 0.42],
    [5.12, 0.36, 0.36, -0.18, 0.42],
    [5.31, 0.14, 0.14, -0.18, 0.42],
  ], {n: 6, c: [GOLD_MID, GOLD_BRIGHT]})

  // 3. Seven broad folded parasol leaves radiating in a wide open star
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.18 + ((i % 3) - 1) * 0.05
    const len = 2.02 + ((i * 5) % 3 - 1) * 0.16
    const arch = 0.20 + (i % 2) * 0.08
    const drop = 0.34 + ((i + 1) % 3) * 0.10
    const wide = 0.62 + (i % 2) * 0.06
    const isRose = i % 2 === 0
    parasolLeaf(b, hub, a, len, arch, drop, wide,
      isRose ? LEAF_ROSE : LEAF_PEACH,
      isRose ? LEAF_ROSE_TIP : LEAF_PEACH_TIP)
  }

  // 4. Six hanging golden diamond seed pods suspended on slim stalks below the parasol leaves
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.45
    const r = 0.48 + (i % 2) * 0.22
    const hang = 0.52 + (i % 3) * 0.18
    const sx = hub[0] + Math.sin(a) * r
    const sz = hub[2] + Math.cos(a) * r
    const topY = hub[1] - 0.04
    const botY = topY - hang

    limb(b, [
      [hub[0] + Math.sin(a) * 0.16, topY, hub[2] + Math.cos(a) * 0.16],
      [sx, botY + 0.12, sz],
    ], [0.022, 0.016], {n: 3, c: STEM_DARK})

    b.at(sx, 0, sz, a, () => {
      loft(b, [
        [botY - 0.17, 0.01, 0.01],
        [botY,        0.14, 0.14],
        [botY + 0.15, 0.01, 0.01],
      ], {n: 4, c: [GOLD_DARK, GOLD_BRIGHT]})
    })
  }
}
