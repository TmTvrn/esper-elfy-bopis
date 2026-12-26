const BAR = '#9aa7bc'
const BAR_END = '#5c687d'
const KNIT_A = '#e85878'
const KNIT_B = '#f2c646'
const KNIT_C = '#45c4b0'
const CREAM = '#fcf5e6'
const CREAM_SH = '#e3d5ba'
const BUTTON = '#232433'
const BLUSH = '#ff94a8'
const MITT = '#45c4b0'
const MITT_CUFF = '#fcf5e6'

export default b => {
  // === BRUSHED STEEL TROLLEY BAR (centered at y = 0.044) ===
  b.cyl(0.025, 0.242, 0, 0.044, 0, {n: 10, c: BAR, rz: Math.PI / 2})
  b.cyl(0.026, 0.006, -0.119, 0.044, 0, {n: 10, c: BAR_END, rz: Math.PI / 2})
  b.cyl(0.026, 0.006, 0.119, 0.044, 0, {n: 10, c: BAR_END, rz: Math.PI / 2})

  // === KNITTED SLEEVE WITH PLUMP ALTERNATING KNIT RIDGES (floor at y = 0.00) ===
  // Single inner yarn core visible in the knit grooves between ridges
  b.cyl(0.039, 0.158, 0, 0.044, 0, {n: 10, c: CREAM_SH, rz: Math.PI / 2})
  const cols = [KNIT_A, KNIT_B, KNIT_C, KNIT_A, KNIT_B, KNIT_C, KNIT_A]
  for (let i = 0; i < cols.length; i++) {
    const rx = -0.072 + i * 0.024
    b.cyl(0.044, 0.019, rx, 0.044, 0, {n: 10, c: cols[i], rz: Math.PI / 2})
  }
  // Decorative stitched yarn button on the back (+z) so back view is fun to turn
  b.cyl(0.012, 0.006, -0.018, 0.048, 0.044, {n: 8, c: CREAM, rx: Math.PI / 2})
  b.box(0.008, 0.003, 0.008, -0.018, 0.048, 0.045, {c: KNIT_A})
  b.box(0.003, 0.008, 0.008, -0.018, 0.048, 0.045, {c: KNIT_A})

  // === SMALL KNITTED MITTS HOLDING THE TROLLEY BAR ON BOTH ENDS ===
  for (const s of [-1, 1]) {
    const mx = s * 0.092
    b.cyl(0.034, 0.012, mx - s * 0.004, 0.044, 0, {n: 8, c: MITT_CUFF, rz: Math.PI / 2})
    b.box(0.022, 0.038, 0.046, mx + s * 0.006, 0.050, -0.012, {c: MITT, rx: 0.22})
    b.box(0.014, 0.016, 0.022, mx - s * 0.002, 0.042, -0.036, {c: KNIT_B, ry: s * 0.35})
  }

  // === CREATURE'S KNITTED FACE ON TOP OF THE COZY (-z facing) ===
  b.at(-0.016, 0.092, -0.004, 0, () => {
    b.ball(0.030, 0, 0, 0, {c: KNIT_A, s: [1.18, 0.88, 0.92], detail: 0})
    b.ball(0.012, -0.028, 0.022, 0.002, {c: KNIT_B, detail: 0})
    b.ball(0.012, 0.028, 0.022, 0.002, {c: KNIT_B, detail: 0})
    for (const s of [-1, 1]) {
      b.cyl(0.0075, 0.005, s * 0.014, 0.005, -0.024, {n: 6, c: BUTTON, rx: Math.PI / 2})
      b.box(0.003, 0.003, 0.004, s * 0.012, 0.007, -0.026, {c: CREAM})
      b.box(0.009, 0.005, 0.004, s * 0.022, -0.004, -0.022, {c: BLUSH, ry: -s * 0.35})
    }
    b.box(0.014, 0.0035, 0.004, 0, -0.007, -0.026, {c: CREAM})
  })

  // === FLUFFY POMPOM MADE FROM YARN TUFTS (top-right) ===
  b.at(0.072, 0.096, 0.002, 0, () => {
    b.ball(0.016, 0, 0, 0, {c: CREAM_SH, detail: 0})
    const tufts = [
      [0.011, 0.006, 0.003, CREAM, 0.4, 0.3],
      [-0.011, 0.008, -0.004, CREAM, -0.5, 0.2],
      [0.003, 0.013, -0.005, KNIT_B, 0.2, -0.4],
      [-0.005, 0.011, 0.008, CREAM, -0.3, 0.6],
      [0.008, -0.006, -0.008, KNIT_A, 0.6, -0.3],
      [-0.008, -0.005, 0.009, CREAM, -0.4, -0.5],
      [0.002, 0.002, -0.012, CREAM, 0.3, 0.2],
      [0.002, 0.003, 0.012, KNIT_C, -0.2, 0.4],
    ]
    for (const [tx, ty, tz, tc, rx, rz] of tufts) {
      b.box(0.014, 0.016, 0.012, tx, ty, tz, {c: tc, rx, rz})
    }
  })
}
