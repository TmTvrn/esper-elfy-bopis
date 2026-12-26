import {limb} from 'parts'

const BODY_TEAL = '#3ec9ba'
const BODY_DARK = '#27948c'
const PANEL_PINK = '#f279a8'
const PANEL_CREAM = '#faf0d7'
const COUNTER_CREAM = '#f7ebd0'
const COUNTER_EDGE = '#d9c59e'

const WHEEL_PINK = '#f285b3'
const WHEEL_HUB = '#c94c82'
const SPOKE_GOLD = '#f2c96b'

const AWNING_PINK = '#eb5996'
const AWNING_CREAM = '#fcf2d9'
const AWNING_UNDER = '#b83c72'

const GLASS_JAR = '#e3f7fa'
const LID_GOLD = '#d99e44'
const SWEET_PINK = '#f56295'
const SWEET_GOLD = '#f7cb45'
const SWEET_MINT = '#52d99a'
const SWEET_BLUE = '#4da6f0'
const SWEET_LILAC = '#b578e6'

const BAL_ORANGE = '#f58c38'
const BAL_BLUE = '#429ef0'
const BAL_MINT = '#47cf96'
const BAL_PINK = '#e84d91'
const BAL_GOLD = '#f7c83b'
const STRING_CREAM = '#ede6d8'

export default b => {
  // 1. Rounded cart body with recessed wainscot panels (y = 0.24..1.04 m)
  b.chamfer(1.74, 0.76, 0.88, 0, 0.63, 0, {r: 0.075, c: [BODY_DARK, BODY_TEAL]})

  // Recessed front & back decorative candy-shop wainscot panels + center starburst emblem
  for (const sz of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      if (sz < 0 && i === 0) continue
      b.box(0.24, 0.56, 0.03, i * 0.31, 0.63, sz * 0.445, {
        c: i % 2 === 0 ? PANEL_PINK : PANEL_CREAM,
      })
    }
  }
  // Starburst medallion in front center
  b.box(0.26, 0.26, 0.036, 0, 0.64, -0.445, {c: PANEL_PINK})
  b.box(0.26, 0.26, 0.036, 0, 0.64, -0.448, {rz: 0.785, c: PANEL_CREAM})

  // Rear support legs on y = 0 (back corners) + curved push handle on left (-x)
  for (const sx of [-1, 1]) {
    b.cyl(0.036, 0.28, sx * 0.64, 0.14, 0.30, {n: 6, c: BODY_DARK})
  }
  // Thick cream counter top slab (y = 1.02..1.08 m)
  b.chamfer(1.90, 0.068, 1.00, 0, 1.045, 0, {r: 0.018, c: [COUNTER_EDGE, COUNTER_CREAM]})

  // 2. TWO TWELVE-SPOKE WHEELS touching y = 0 (at x = ±0.56, z = -0.47, R = 0.35 m)
  for (const sx of [-1, 1]) {
    b.at(sx * 0.56, 0.35, -0.47, 0, () => {
      b.ring(0.32, 0.030, 0, 0, 0, {n: 12, m: 3, c: WHEEL_PINK})
      b.cyl(0.062, 0.075, 0, 0, 0, {n: 6, rx: Math.PI / 2, c: WHEEL_HUB})
      for (let k = 0; k < 6; k++) {
        b.box(0.61, 0.016, 0.016, 0, 0, 0, {rz: (k / 6) * Math.PI, c: SPOKE_GOLD})
      }
    })
  }

  // 3. Four awning posts + SCALLOPED AWNING WITH THICKNESS AND UNDERSIDE (y = 1.08..2.26 m)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.cyl(0.026, 1.06, sx * 0.84, 1.60, sz * 0.40, {n: 4, c: WHEEL_PINK})
    }
  }
  for (let i = 0; i < 7; i++) {
    const ax = -0.78 + i * 0.26
    const isPink = i % 2 === 0
    b.box(0.26, 0.052, 1.18, ax, 2.20, -0.02, {rx: 0.16, c: isPink ? AWNING_PINK : AWNING_CREAM})
    b.cyl(0.125, 0.048, ax, 2.04, -0.58, {n: 5, rx: Math.PI / 2, c: isPink ? AWNING_PINK : AWNING_CREAM})
    b.cyl(0.115, 0.042, ax, 2.21,  0.54, {n: 5, rx: Math.PI / 2, c: isPink ? AWNING_PINK : AWNING_CREAM})
  }
  b.box(1.80, 0.024, 1.14, 0, 2.168, -0.02, {rx: 0.16, c: AWNING_UNDER})

  // 4. JARS WITH LIDS AND VISIBLE SWEETS + giant swirled lollipops!
  const jarCols = [SWEET_PINK, SWEET_GOLD, SWEET_MINT, SWEET_BLUE, SWEET_LILAC]
  for (let i = 0; i < 5; i++) {
    const jx = -0.56 + i * 0.28
    // Visible colorful sweets inside the clear glass jar
    b.cyl(0.066, 0.16, jx, 1.17, -0.22, {n: 6, c: jarCols[i]})
    b.cyl(0.088, 0.22, jx, 1.19, -0.22, {n: 6, c: GLASS_JAR, glass: true})
    // Brass jar lid with knob
    b.cyl(0.076, 0.045, jx, 1.32, -0.22, {r2: 0.042, n: 6, c: LID_GOLD})
  }

  // Four colorful giant lollipops standing in a display bar behind the jars
  b.box(1.22, 0.04, 0.10, 0, 1.10, 0.14, {c: COUNTER_EDGE})
  for (let i = 0; i < 4; i++) {
    const lx = -0.42 + i * 0.28
    b.cyl(0.012, 0.34, lx, 1.28, 0.14, {n: 4, c: COUNTER_CREAM})
    b.cyl(0.115, 0.038, lx, 1.48, 0.14, {n: 6, rx: Math.PI / 2, c: jarCols[i]})
    b.cyl(0.062, 0.044, lx, 1.48, 0.14, {n: 6, rx: Math.PI / 2, c: COUNTER_CREAM})
  }

  // 5. BALLOONS WITH KNOTS AND STRINGS THAT MEET IN ONE HAND-TIED BUNCH!
  const bunch = [0.84, 1.66, -0.40]
  b.cyl(0.046, 0.055, bunch[0], bunch[1], bunch[2], {n: 5, c: AWNING_PINK})

  const balloons = [
    {p: [0.68, 2.98, -0.22], r: 0.22, c: BAL_BLUE},
    {p: [0.92, 3.22,  0.04], r: 0.23, c: BAL_ORANGE},
    {p: [0.54, 3.10,  0.14], r: 0.21, c: BAL_MINT},
    {p: [0.96, 2.74, -0.34], r: 0.20, c: BAL_PINK},
    {p: [0.82, 2.66,  0.22], r: 0.19, c: BAL_GOLD},
  ]
  for (const bl of balloons) {
    const [bx, by, bz] = bl.p
    const knotY = by - bl.r * 1.18

    b.lathe([
      [0.04, knotY - 0.03], // tied balloon knot flare!
      [0.014, knotY + 0.01], // pinched neck
      [bl.r * 0.72, by - bl.r * 0.55],
      [bl.r,        by + bl.r * 0.12],
      [bl.r * 0.74, by + bl.r * 0.80],
      [0.00,        by + bl.r * 1.05],
    ], bx, 0, bz, {n: 6, c: bl.c})

    limb(b, [
      bunch,
      [bx, knotY - 0.03, bz],
    ], [0.008, 0.007], {n: 3, c: STRING_CREAM})
  }
}
