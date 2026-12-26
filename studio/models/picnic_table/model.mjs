import {limb} from 'parts'

const WOOD_LIGHT = '#b87642'
const WOOD_MID = '#9c5e31'
const WOOD_DARK = '#7a4522'

const STEEL_DARK = '#474c5c'
const STEEL_MID = '#6e7587'
const POLE_LIGHT = '#c4cbd6'
const POLE_DARK = '#8d96a6'

const SEAT_TEAL_TOP = '#2fa89c'
const SEAT_TEAL_SIDE = '#1f7870'
const SEAT_PINK_TOP = '#f578ad'
const SEAT_PINK_SIDE = '#c94b82'

const CANOPY_CORAL = '#f06859'
const CANOPY_CORAL_SHADE = '#d44e42'
const CANOPY_CREAM = '#faf0cb'
const CANOPY_CREAM_SHADE = '#e6d7a5'
const CANOPY_LINING = '#e8c49e'
const RIB_WOOD = '#6e4526'

export default b => {
  // 1. Weighted central steel base on y = 0 & central pole up to finial (y = 2.87 m)
  b.cyl(0.24, 0.08, 0, 0.04, 0, {r2: 0.18, n: 8, c: STEEL_DARK})
  b.cyl(0.065, 0.74, 0, 0.39, 0, {n: 6, c: STEEL_MID})
  b.cyl(0.032, 2.02, 0, 1.73, 0, {n: 6, c: [POLE_DARK, POLE_LIGHT]})
  b.cyl(0.056, 0.10, 0, 2.22, 0, {n: 6, c: STEEL_DARK})
  b.cyl(0.052, 0.06, 0, 2.71, 0, {n: 6, c: STEEL_DARK})
  b.cyl(0.042, 0.14, 0, 2.80, 0, {r2: 0.004, n: 6, c: POLE_LIGHT})

  // 2. Outdoor round tabletop at exact y = 0.795 m: thick cedar planks with crisp visible gaps!
  b.cyl(0.56, 0.045, 0, 0.739, 0, {n: 8, c: STEEL_DARK})
  const plankSpecs = [
    {z: -0.45, len: 0.80, c: WOOD_MID},
    {z: -0.27, len: 1.08, c: WOOD_LIGHT},
    {z: -0.09, len: 1.20, c: WOOD_MID},
    {z:  0.09, len: 1.20, c: WOOD_LIGHT},
    {z:  0.27, len: 1.08, c: WOOD_MID},
    {z:  0.45, len: 0.80, c: WOOD_DARK},
  ]
  for (const p of plankSpecs) {
    b.box(p.len, 0.046, 0.155, 0, 0.772, p.z, {c: p.c})
  }
  for (const s of [-1, 1]) {
    b.box(0.055, 0.036, 0.96, s * 0.28, 0.739, 0, {c: WOOD_DARK})
  }

  // 3. Three thick seats on graceful bent tubular legs (exact seat height y = 0.490 m)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.15
    const sx = Math.sin(a), sz = Math.cos(a)
    const isPink = i === 2
    const topCol = isPink ? SEAT_PINK_TOP : SEAT_TEAL_TOP
    const sideCol = isPink ? SEAT_PINK_SIDE : SEAT_TEAL_SIDE

    limb(b, [
      [sx * 0.08, 0.26, sz * 0.08],
      [sx * 0.44, 0.22, sz * 0.44],
      [sx * 0.80, 0.04, sz * 0.80],
      [sx * 0.92, 0.20, sz * 0.92],
      [sx * 0.90, 0.432, sz * 0.90],
    ], [0.034, 0.030, 0.030, 0.028, 0.034], {n: 4, c: [STEEL_DARK, STEEL_MID]})

    b.cyl(0.095, 0.045, sx * 0.80, 0.022, sz * 0.80, {r2: 0.075, n: 6, c: STEEL_DARK})

    // Thick beveled round bench seat (y = 0.422..0.490 m)
    b.lathe([
      [0.00, 0.422],
      [0.20, 0.422],
      [0.24, 0.450],
      [0.24, 0.478],
      [0.21, 0.490],
      [0.00, 0.490],
    ], sx * 0.90, 0, sz * 0.90, {n: 8, c: [sideCol, topCol]})
  }

  // 4. Parasol canopy with 8 scalloped folded gores, contrasting inner LINING, 8 thick ribs, and stretcher struts
  const N = 8
  const apex = [0, 2.71, 0]
  const apexIn = [0, 2.67, 0]
  const runner = [0, 2.22, 0]
  const R_MID = 0.72, Y_MID = 2.44
  const R_OUT = 1.37, Y_OUT = 2.12

  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2
    const a1 = ((i + 1) / N) * Math.PI * 2
    const am = (a0 + a1) * 0.5

    const m0 = [Math.sin(a0) * R_MID, Y_MID, Math.cos(a0) * R_MID]
    const m1 = [Math.sin(a1) * R_MID, Y_MID, Math.cos(a1) * R_MID]
    const mm = [Math.sin(am) * (R_MID * 0.95), Y_MID - 0.035, Math.cos(am) * (R_MID * 0.95)]
    const o0 = [Math.sin(a0) * R_OUT, Y_OUT, Math.cos(a0) * R_OUT]
    const o1 = [Math.sin(a1) * R_OUT, Y_OUT, Math.cos(a1) * R_OUT]
    const om = [Math.sin(am) * (R_OUT * 0.92), Y_OUT + 0.09, Math.cos(am) * (R_OUT * 0.92)]

    const m0i = [m0[0], m0[1] - 0.025, m0[2]]
    const m1i = [m1[0], m1[1] - 0.025, m1[2]]
    const o0i = [o0[0], o0[1] - 0.020, o0[2]]
    const o1i = [o1[0], o1[1] - 0.020, o1[2]]
    const omi = [om[0], om[1] - 0.020, om[2]]

    const colA = i % 2 === 0 ? CANOPY_CORAL : CANOPY_CREAM
    const colB = i % 2 === 0 ? CANOPY_CORAL_SHADE : CANOPY_CREAM_SHADE

    // Outer folded canopy (CCW when viewed from ABOVE!)
    b.tri(apex, mm, m0, {c: colA})
    b.tri(apex, m1, mm, {c: colB})
    b.tri(m0, om, o0, {c: colA})
    b.tri(m0, mm, om, {c: colA})
    b.tri(mm, m1, om, {c: colB})
    b.tri(m1, o1, om, {c: colB})

    // Inner contrasting warm lining (CCW when viewed from BELOW!)
    b.tri(apexIn, m0i, m1i, {c: CANOPY_LINING})
    b.tri(m0i, omi, m1i, {c: CANOPY_LINING})
    b.tri(m0i, o0i, omi, {c: CANOPY_LINING})
    b.tri(m1i, omi, o1i, {c: CANOPY_LINING})

    // Thick structural parasol rib from apex to scallop tip
    limb(b, [apex, m0i, o0i], [0.018, 0.018, 0.014], {n: 4, c: RIB_WOOD})
    // Inner stretcher strut from pole runner collar out to mid-rib
    limb(b, [runner, m0i], [0.014, 0.014], {n: 3, c: RIB_WOOD})
  }
}
