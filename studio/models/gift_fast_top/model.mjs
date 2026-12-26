import {loft, limb} from 'parts'

const BODY = '#f27c35'
const BODY_HI = '#ffa24f'
const BODY_DARK = '#c4521d'
const BAND_A = '#2ec4ba'
const BAND_B = '#e8487a'
const TIP = '#b8c4d4'
const STEM_CAP = '#ffd454'
const WHITE = '#ffffff'
const SWIRL = '#1f2136'
const BLUSH = '#ff8ca1'
const SPEED = '#fff08a'
const SPEED_HI = '#7af0ff'

function swirlEye(b, x, y, z, ry) {
  b.at(x, y, z, ry, () => {
    // White sclera disc
    b.cyl(0.017, 0.006, 0, 0, 0, {n: 8, c: WHITE, rx: Math.PI / 2})
    // Crisp dizzy spiral built from a miniature 2D spiral limb on the front face
    const pts = []
    const rads = []
    for (let i = 0; i <= 10; i++) {
      const t = i / 10
      const a = t * Math.PI * 3.2
      const r = 0.002 + t * 0.0115
      pts.push([Math.cos(a) * r, Math.sin(a) * r, -0.0038])
      rads.push(0.0018)
    }
    limb(b, pts, rads, {n: 3, c: SWIRL})
  })
}

export default b => {
  // === ONE RING OF SPEED UNDER THE TOP (y = 0.005, tapered motion whoosh) ===
  const speedPts = []
  const speedR = []
  for (let i = 0; i <= 16; i++) {
    const t = i / 16
    const a = -0.3 + t * Math.PI * 1.72
    const rad = 0.094 + Math.sin(t * Math.PI) * 0.006
    speedPts.push([Math.cos(a) * rad, 0.005 + Math.sin(t * Math.PI) * 0.003, Math.sin(a) * rad])
    speedR.push(0.0018 + t * 0.0042)
  }
  limb(b, speedPts, speedR, {n: 4, c: SPEED, glow: true})
  // Tiny trailing speed accent dash
  limb(b, [
    [0.068, 0.006, -0.044],
    [0.080, 0.007, -0.006],
    [0.070, 0.006, 0.038],
  ], [0.0016, 0.0028, 0.0016], {n: 4, c: SPEED_HI, glow: true})

  // === TILTED SPINNING TOP BODY (pivoted right at floor tip y = 0.00!) ===
  b.at(0, 0, 0, 0, () => {
    // Tip point sits cleanly at (0, 0, 0) while body tilts dynamically at rz = -0.22
    const tilt = -0.22
    const ct = Math.cos(tilt), st = Math.sin(tilt)
    const tx = (x, y) => x * ct - y * st
    const ty = (x, y) => x * st + y * ct

    // Metal spinning tip cone at y = 0.00
    b.cyl(0.005, 0.018, tx(0, 0.009), ty(0, 0.009), 0, {n: 6, c: TIP, rz: tilt})

    // Main top body built from 6 tilted coaxial tiers (100% outward normals)
    const tiers = [
      [0.028, 0.022, 0.020, BODY_DARK],
      [0.050, 0.048, 0.024, BODY_DARK],
      [0.072, 0.082, 0.020, BAND_A],   // Color Band 1: turquoise equator ring!
      [0.090, 0.072, 0.018, BODY],
      [0.105, 0.052, 0.015, BODY_HI],
      [0.118, 0.026, 0.012, BODY_HI],
    ]
    for (const [yy, rr, hh, cc] of tiers) {
      b.cyl(rr, hh, tx(0, yy), ty(0, yy), 0, {n: 10, c: cc, rz: tilt})
    }

    // Color Band 2: vibrant berry-magenta helical band turning boldly round the body!
    const bandPts = []
    const bandR = []
    for (let i = 0; i <= 14; i++) {
      const t = i / 14
      const a = t * Math.PI * 2
      const ly = 0.058 + Math.sin(a) * 0.018 + 0.032
      const lr = 0.078 - Math.abs(ly - 0.076) * 0.65 + 0.006
      const lx = Math.cos(a) * lr
      const lz = Math.sin(a) * lr
      bandPts.push([tx(lx, ly), ty(lx, ly), lz])
      bandR.push(0.006)
    }
    limb(b, bandPts, bandR, {n: 4, c: BAND_B})

    // Spinning handle stem + rounded gold finial knob
    b.cyl(0.013, 0.046, tx(0, 0.142), ty(0, 0.142), 0, {n: 8, c: BODY, rz: tilt})
    b.cyl(0.016, 0.010, tx(0, 0.166), ty(0, 0.166), 0, {n: 8, c: STEM_CAP, rz: tilt})

    // === DIZZY FACE WITH SWIRL EYES & WAVY MOUTH ON FRONT (-z) ===
    swirlEye(b, tx(-0.025, 0.098), ty(-0.025, 0.098), -0.068, 0.24)
    swirlEye(b, tx(0.025, 0.098), ty(0.025, 0.098), -0.068, -0.24)
    // Rosy dizzy cheeks
    b.box(0.012, 0.007, 0.005, tx(-0.044, 0.086), ty(-0.044, 0.086), -0.066, {c: BLUSH, ry: 0.45, rz: tilt})
    b.box(0.012, 0.007, 0.005, tx(0.044, 0.086), ty(0.044, 0.086), -0.066, {c: BLUSH, ry: -0.45, rz: tilt})
    // Wavy dizzy mouth (~)
    b.box(0.010, 0.004, 0.005, tx(-0.009, 0.085), ty(-0.009, 0.085), -0.078, {c: SWIRL, rz: tilt + 0.35})
    b.box(0.010, 0.004, 0.005, tx(0.000, 0.086), ty(0.000, 0.086), -0.079, {c: SWIRL, rz: tilt - 0.35})
    b.box(0.010, 0.004, 0.005, tx(0.009, 0.085), ty(0.009, 0.085), -0.078, {c: SWIRL, rz: tilt + 0.35})
  })
}
