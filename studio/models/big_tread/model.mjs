import {PI, tau, sin, cos, sunlit, shaded} from 'kit'

const RUBBER = '#27292e',
  RUBBER_DK = '#1b1d21',
  RUBBER_LT = '#383b42',
  YELLOW = '#f4be2a',
  YELLOW_DK = shaded(YELLOW, 0.2),
  YELLOW_LT = sunlit(YELLOW, 0.14),
  RED = '#d8452c',
  RED_DK = shaded(RED, 0.24),
  TEAL = '#2ca6a4',
  TEAL_DK = shaded(TEAL, 0.2),
  DARK = '#16141a'

const CY = 1.15

const cylPt = (r, theta, z) => [r * cos(theta), CY + r * sin(theta), z]

function quadOut(b, p0, p1, p2, p3, refOut, o) {
  const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2]
  const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2]
  const nx = uy * (-vz) - (-uz) * vy
  const ny = (-uz) * vx - ux * (-vz)
  const nz = ux * vy - uy * vx
  const dot = nx * refOut[0] + ny * refOut[1] + nz * (-refOut[2])
  if (dot >= 0) {
    b.tri(p0, p1, p2, o).tri(p0, p2, p3, o)
  } else {
    b.tri(p0, p2, p1, o).tri(p0, p3, p2, o)
  }
}

// One chunky curved chevron tread lug on side s (-1 front, +1 back) at angle a
function treadLug(b, a, s) {
  const r0 = 0.94,
    r1 = 1.15,
    wBase = 0.098,
    wTop = 0.070

  // Interlocking staggered chevron tips crossing slightly past centerline
  const stations = [
    {z: s * 0.495, da: 0.0, rTop: 1.07, zInset: -s * 0.035},
    {z: s * 0.28, da: 0.15, rTop: r1, zInset: 0},
    {z: -s * 0.035, da: 0.28, rTop: r1, zInset: s * 0.02},
  ]

  const baseL = stations.map(st => cylPt(r0, a + st.da - wBase, st.z))
  const baseR = stations.map(st => cylPt(r0, a + st.da + wBase, st.z))
  const topL = stations.map(st => cylPt(st.rTop, a + st.da - wTop, st.z + st.zInset))
  const topR = stations.map(st => cylPt(st.rTop, a + st.da + wTop, st.z + st.zInset))

  const midDir = [cos(a + 0.14), sin(a + 0.14), 0]
  const tanL = [sin(a + 0.14), -cos(a + 0.14), 0]
  const tanR = [-sin(a + 0.14), cos(a + 0.14), 0]

  for (let i = 0; i < 2; i++) {
    quadOut(b, topL[i], topR[i], topR[i + 1], topL[i + 1], midDir, {c: RUBBER_LT})
    quadOut(b, baseL[i], topL[i], topL[i + 1], baseL[i + 1], tanL, {c: RUBBER})
    quadOut(b, baseR[i], baseR[i + 1], topR[i + 1], topR[i], tanR, {c: RUBBER_DK})
  }
  quadOut(b, baseL[0], baseR[0], topR[0], topL[0], [0, 0, s], {c: RUBBER})
  quadOut(b, baseL[2], topL[2], topR[2], baseR[2], [0, 0, -s], {c: RUBBER_DK})
}

export default b => {
  // 1. Tire carcass (centered at y = 1.15)
  b.lathe(
    [
      [0.62, -0.40],
      [0.70, -0.48],
      [0.82, -0.51],
      [0.94, -0.49],
      [1.02, -0.40],
      [1.04, 0.0],
      [1.02, 0.40],
      [0.94, 0.49],
      [0.82, 0.51],
      [0.70, 0.48],
      [0.62, 0.40],
    ],
    0, CY, 0, {n: 24, rx: PI / 2, c: [RUBBER_DK, RUBBER]},
  )

  for (const s of [-1, 1]) {
    b.ring(0.80, 0.024, 0, CY, s * 0.495, {n: 20, m: 5, c: RUBBER_LT})
  }

  // 2. 16 staggered interlocking chevron lug pairs (32 lugs)
  const N_LUGS = 16
  for (let i = 0; i < N_LUGS; i++) {
    const aFront = -PI / 2 - 0.15 + (i * tau) / N_LUGS
    const aBack = aFront + tau / (N_LUGS * 2)
    treadLug(b, aFront, -1)
    treadLug(b, aBack, 1)
  }

  // 3. Clean Yellow Deep-Dish Rim Barrel (wider to match reference, both sides finished)
  b.lathe(
    [
      [0.54, -0.46],
      [0.63, -0.48],
      [0.66, -0.44],
      [0.66, -0.38],
      [0.60, -0.35],
      [0.56, -0.18],
      [0.56, 0.18],
      [0.60, 0.35],
      [0.66, 0.38],
      [0.66, 0.44],
      [0.63, 0.48],
      [0.54, 0.46],
      [0.52, 0.36],
      [0.52, -0.36],
      [0.54, -0.46],
    ],
    0, CY, 0, {n: 24, rx: PI / 2, c: [YELLOW_DK, YELLOW]},
  )

  // Central axle sleeve connecting front and back hubs
  b.cyl(0.26, 0.68, 0, CY, 0, {n: 16, rx: PI / 2, c: [YELLOW_DK, YELLOW]})

  // 4. Both Hub Faces (front -z and back +z): 5 spokes, red hex nut, 4 solid teal clips
  for (const s of [-1, 1]) {
    const zHub = s * 0.22

    // Yellow central hub boss collar
    b.cyl(0.28, 0.14, 0, CY, zHub + s * 0.04, {n: 12, rx: PI / 2, c: YELLOW_LT})

    // 5 clean chunky yellow spokes radiating to the rim
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5 + 0.18
      const rMid = 0.39
      const sx = cos(a) * rMid
      const sy = CY + sin(a) * rMid
      b.chamfer(0.36, 0.105, 0.11, sx, sy, zHub, {r: 0.018, rz: a + 0.18, c: [YELLOW_DK, YELLOW]})
      // Molded screw boss at outer end of each spoke
      const bx = cos(a + 0.05) * 0.49
      const by = CY + sin(a + 0.05) * 0.49
      b.cyl(0.038, 0.06, bx, by, zHub + s * 0.04, {n: 8, rx: PI / 2, c: YELLOW_LT})
    }

    // 4 small teal clips solidly embedded into the inner yellow rim flange
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4 + 0.45
      const cx = cos(a) * 0.51
      const cy = CY + sin(a) * 0.51
      b.chamfer(0.095, 0.052, 0.10, cx, cy, zHub + s * 0.055, {r: 0.012, rz: a, c: [TEAL_DK, TEAL]})
    }

    // Red circular washer base + chunky Red Hexagon Nut + dark hex socket recess
    b.cyl(0.21, 0.08, 0, CY, zHub + s * 0.10, {n: 12, rx: PI / 2, c: RED_DK})
    b.cyl(0.175, 0.14, 0, CY, zHub + s * 0.155, {n: 6, rx: PI / 2, c: [RED_DK, RED]})
    b.cyl(0.075, 0.04, 0, CY, zHub + s * 0.215, {n: 6, rx: PI / 2, c: DARK})
  }
}
