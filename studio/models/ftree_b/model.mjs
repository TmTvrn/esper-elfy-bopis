import {loft} from 'parts'

const BARK_DARK = '#3d2542'
const BARK_MID = '#613c63'

const BELL_LOW_TOP = '#42bd9f'
const BELL_LOW_TIP = '#75dbad'
const BELL_LOW_UNDER = '#1c635e'

const BELL_MID_TOP = '#6ed48a'
const BELL_MID_TIP = '#a4e887'
const BELL_MID_UNDER = '#277d66'

const BELL_HIGH_TOP = '#a8e36d'
const BELL_HIGH_TIP = '#d6f27e'
const BELL_HIGH_UNDER = '#449461'

const BELL_CROWN = '#d8f27c'
const BELL_CROWN_TIP = '#edf799'

// Broad hanging bell-leaf with center crease that drapes deeply downward then turns UP at the tip (8 tris double-sided)
const bellLeaf = (b, root, angle, len, drop, wide, tipLift, topCol, tipCol, underCol) => {
  const sx = Math.sin(angle), sz = Math.cos(angle)
  const px = Math.cos(angle), pz = -Math.sin(angle)
  const [rx, ry, rz] = root

  // Midpoint drapes steeply downward like a hanging bell skirt
  const mx = rx + sx * (len * 0.54)
  const my = ry - drop
  const mz = rz + sz * (len * 0.54)
  const mL = [mx - px * wide, my + 0.12, mz - pz * wide]
  const mR = [mx + px * wide, my + 0.12, mz + pz * wide]
  const mC = [mx, my - 0.08, mz]

  // Outer tip sweeps out and curls gracefully UPWARD
  const tip = [rx + sx * len, my + tipLift, rz + sz * len]

  // Top sunlit surface
  b.tri(root, mC, mL, {c: topCol})
  b.tri(root, mR, mC, {c: topCol})
  b.tri(mC, tip, mL, {c: tipCol})
  b.tri(mC, mR, tip, {c: tipCol})

  // Dark shaded underside
  b.tri(root, mL, mC, {c: underCol})
  b.tri(root, mC, mR, {c: underCol})
  b.tri(mC, mL, tip, {c: underCol})
  b.tri(mC, tip, mR, {c: underCol})
}

export default b => {
  // 1. Gently S-curved plum-bark trunk thickened cleanly at a flat y = 0 foot
  loft(b, [
    [0.00, 0.36, 0.32,  0.00,  0.00],
    [0.55, 0.22, 0.20,  0.05, -0.06],
    [1.65, 0.17, 0.16,  0.08, -0.10],
    [3.00, 0.14, 0.13, -0.03,  0.08],
    [4.40, 0.11, 0.11, -0.08,  0.12],
    [5.65, 0.06, 0.06, -0.03,  0.04],
  ], {n: 5, c: [BARK_DARK, BARK_MID]})

  // 2. Four lush stacked bell skirts of long hanging leaves with upturned tips, each twisted against the last!
  const tiers = [
    {y: 2.55, ox: -0.02, oz:  0.04, count: 7, twist: 0.08, len: 1.72, drop: 1.15, wide: 0.56, lift: 0.44, top: BELL_LOW_TOP,  tip: BELL_LOW_TIP,   under: BELL_LOW_UNDER},
    {y: 3.65, ox:  0.08, oz: -0.03, count: 6, twist: 0.58, len: 1.48, drop: 0.98, wide: 0.50, lift: 0.40, top: BELL_MID_TOP,  tip: BELL_MID_TIP,   under: BELL_MID_UNDER},
    {y: 4.68, ox:  0.11, oz: -0.08, count: 6, twist: 1.12, len: 1.18, drop: 0.82, wide: 0.42, lift: 0.36, top: BELL_HIGH_TOP, tip: BELL_HIGH_TIP,  under: BELL_HIGH_UNDER},
    {y: 5.54, ox:  0.05, oz: -0.04, count: 5, twist: 1.68, len: 0.86, drop: 0.60, wide: 0.34, lift: 0.30, top: BELL_CROWN,    tip: BELL_CROWN_TIP, under: BELL_HIGH_UNDER},
  ]

  for (const t of tiers) {
    for (let i = 0; i < t.count; i++) {
      const jitter = ((i * 7) % 5 - 2) * 0.045
      const a = t.twist + (i / t.count) * Math.PI * 2 + jitter
      const l = t.len * (1 + ((i % 3) - 1) * 0.08)
      const d = t.drop * (1 + (((i + 1) % 3) - 1) * 0.07)
      bellLeaf(b, [t.ox, t.y, t.oz], a, l, d, t.wide, t.lift, t.top, t.tip, t.under)
    }
  }

  // 3. Flared bell-bud crown finial at the apex (reaches y = 6.22 m)
  loft(b, [
    [5.52, 0.14, 0.14, -0.03, 0.04],
    [5.82, 0.25, 0.23, -0.03, 0.04],
    [6.08, 0.12, 0.12, -0.02, 0.03],
    [6.22, 0.02, 0.02, -0.02, 0.03],
  ], {n: 5, c: [BELL_HIGH_TOP, BELL_CROWN]})
}
