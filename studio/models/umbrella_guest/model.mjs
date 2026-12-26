import {loft, limb, eye, hand, shoe} from 'parts'

const SKIN_MAIN = '#cf483e'
const SKIN_LIGHT = '#e66c5c'
const SKIN_DARK = '#962b28'
const MUZZLE_DARK = '#422236'
const MUZZLE_SOFT = '#633752'

const COAT_LIGHT = '#9cf2cf'
const COAT_MID = '#6bd4ac'
const COAT_DARK = '#43a380'
const COAT_LINING = '#2b6e59'

const BOOT_MAIN = '#3649b0'
const BOOT_DARK = '#22307a'
const BOOT_CUFF = '#667ae0'
const SOLE_DARK = '#1b1f33'

const UMB_GOLD = '#f2be44'
const UMB_CREAM = '#fae396'
const UMB_LINING = '#d96857'
const WOOD_MAIN = '#b87638'
const WOOD_DARK = '#7d4b1e'
const BEAD_CYAN = '#5ed6f2'
const BEAD_LIGHT = '#a8ecff'
const TOWEL_CREAM = '#f5eedc'
const TOWEL_STRIPE = '#8e6ab8'

export default b => {
  // Position guest slightly back-right so the umbrella frames the head cleanly from every angle
  b.at(0.10, 0, 0.34, 0, () => {
    // 1. High rain boots on y = 0 with contrapposto stance (weight on right hip +x, left foot relaxed forward)
    shoe(b, 0.09, 0, 0.02, {s: 0.90, c: BOOT_MAIN, sole: SOLE_DARK, cuff: BOOT_CUFF, turn: 0.14})
    loft(b, [
      [0.08, 0.060, 0.065, 0.02, 0.09],
      [0.24, 0.066, 0.070, 0.02, 0.10],
      [0.37, 0.072, 0.074, 0.01, 0.11],
    ], {n: 6, c: [BOOT_DARK, BOOT_MAIN]})
    b.cyl(0.076, 0.04, 0.11, 0.38, 0.01, {n: 6, c: BOOT_CUFF})
    limb(b, [[0.11, 0.38, 0.01], [0.09, 0.56, 0.00]], [0.058, 0.064], {n: 5, c: SKIN_DARK})

    // Left relaxed leg (-x, stepped forward)
    shoe(b, -0.09, 0, -0.07, {s: 0.90, c: BOOT_MAIN, sole: SOLE_DARK, cuff: BOOT_CUFF, turn: -0.22})
    loft(b, [
      [0.08, 0.060, 0.065, -0.07, -0.09],
      [0.24, 0.064, 0.068, -0.04, -0.08],
      [0.37, 0.070, 0.072, -0.01, -0.07],
    ], {n: 6, c: [BOOT_DARK, BOOT_MAIN]})
    b.cyl(0.074, 0.04, -0.07, 0.38, -0.01, {n: 6, c: BOOT_CUFF})
    limb(b, [[-0.07, 0.38, -0.01], [-0.04, 0.56, -0.01]], [0.056, 0.062], {n: 5, c: SKIN_MAIN})

    // 2. Long raincoat with contrapposto hip shift (+x hip) and wide flared hem with dark lining
    loft(b, [
      [0.46, 0.27, 0.23, -0.01,  0.02], // flared hem outer
      [0.52, 0.26, 0.22, -0.01,  0.03],
      [0.72, 0.21, 0.17,  0.00,  0.06], // weight shifted onto +x hip!
      [0.92, 0.16, 0.14,  0.00,  0.04], // cinched belted waist
      [1.10, 0.19, 0.15,  0.00,  0.01], // chest
      [1.24, 0.18, 0.13,  0.01,  0.00], // shoulders
      [1.30, 0.10, 0.10,  0.01,  0.00], // collar base
    ], {n: 8, c: [COAT_MID, COAT_LIGHT]})

    // Dark inner hem lining for crisp cloth thickness
    loft(b, [
      [0.46, 0.26, 0.22, -0.01, 0.02],
      [0.53, 0.20, 0.16, -0.01, 0.03],
    ], {n: 8, c: COAT_LINING})

    // Coat belt, brass buckle, back rain-cape yoke, and upturned front collar lapels
    loft(b, [
      [0.89, 0.172, 0.152, 0.00, 0.04],
      [0.95, 0.172, 0.152, 0.00, 0.04],
    ], {n: 8, c: COAT_DARK})
    b.box(0.065, 0.065, 0.04, 0.04, 0.92, -0.155, {c: UMB_GOLD})
    b.box(0.08, 0.06, 0.04, 0.04, 0.92, 0.155, {c: COAT_LINING})
    b.slab([
      [-0.17,  0.00],
      [ 0.17,  0.00],
      [ 0.20, -0.22],
      [ 0.00, -0.28],
      [-0.20, -0.22],
    ], 0.045, 0.01, 1.24, 0.13, {rx: 0.18, c: COAT_DARK})
    for (const s of [-1, 1]) {
      b.box(0.075, 0.11, 0.04, s * 0.08, 1.28, -0.10, {ry: s * 0.45, rz: -s * 0.25, c: COAT_LIGHT})
    }

    // 3. Neck & Alien Head: big soft muzzle + two expressive eyes + bold spiky crest
    limb(b, [[0.00, 1.28, 0.00], [-0.01, 1.40, -0.03]], [0.066, 0.060], {n: 5, c: SKIN_DARK})

    b.at(-0.01, 1.48, -0.05, 0.06, () => {
      // Sculpted alien cranium
      loft(b, [
        [-0.11, 0.09, 0.10, 0.02],
        [-0.02, 0.13, 0.14, 0.01],
        [ 0.08, 0.12, 0.13, 0.02],
        [ 0.15, 0.07, 0.08, 0.03],
      ], {n: 7, c: [SKIN_DARK, SKIN_MAIN]})

      // Big soft plush muzzle projecting forward along -z
      loft(b, [
        [-0.11, 0.08, 0.08, -0.10],
        [-0.04, 0.115, 0.12, -0.13],
        [ 0.03, 0.10, 0.10, -0.11],
        [ 0.07, 0.05, 0.05, -0.08],
      ], {n: 7, c: [MUZZLE_DARK, MUZZLE_SOFT]})

      // Soft warm nose pad & gentle smile
      b.chamfer(0.068, 0.042, 0.045, 0, -0.01, -0.235, {r: 0.012, c: SKIN_LIGHT})
      limb(b, [
        [-0.05, -0.07, -0.21],
        [ 0.00, -0.085, -0.225],
        [ 0.05, -0.07, -0.21],
      ], [0.009, 0.011, 0.009], {n: 4, c: MUZZLE_DARK})

      // Two expressive golden eyes above the soft muzzle
      for (const s of [-1, 1]) {
        eye(b, s * 0.085, 0.048, -0.115, 0.035, {
          white: UMB_CREAM,
          iris: '#2a1b3d',
          turn: s * 0.36,
          lid: 0.16,
        })
      }

      // Bold spiky alien crest sweeping back along the crown (6 sculpted fins!)
      const spikes = [
        {p: [0, 0.13, -0.03], tip: [0, 0.24, -0.02], r: 0.030},
        {p: [0, 0.13,  0.03], tip: [0, 0.29,  0.08], r: 0.036},
        {p: [0, 0.10,  0.09], tip: [0, 0.25,  0.19], r: 0.038},
        {p: [0, 0.04,  0.12], tip: [0, 0.14,  0.24], r: 0.036},
        {p: [0, -0.03, 0.11], tip: [0, 0.02,  0.22], r: 0.032},
        {p: [0, -0.09, 0.09], tip: [0, -0.08, 0.18], r: 0.026},
      ]
      for (let i = 0; i < spikes.length; i++) {
        const sp = spikes[i]
        limb(b, [sp.p, sp.tip], [sp.r, 0.008], {
          n: 4,
          flat: 0.35,
          c: i % 2 === 0 ? SKIN_LIGHT : SKIN_MAIN,
        })
      }
    })

    // 4. Arms & Hands
    limb(b, [
      [-0.17, 1.18, 0.00],
      [-0.25, 1.02, -0.14],
      [-0.20, 1.08, -0.34],
    ], [0.056, 0.048, 0.040], {n: 5, c: [COAT_MID, COAT_LIGHT]})
    hand(b, -0.20, 1.08, -0.35, -1, {s: 0.84, c: SKIN_MAIN, curl: 0.75})

    limb(b, [
      [0.17, 1.18, 0.01],
      [0.24, 0.98, -0.06],
      [0.18, 0.96, -0.22],
    ], [0.056, 0.048, 0.040], {n: 5, c: [COAT_MID, COAT_LIGHT]})
    hand(b, 0.18, 0.96, -0.23, 1, {s: 0.84, c: SKIN_MAIN, curl: 0.5})
    b.chamfer(0.11, 0.34, 0.08, 0.22, 0.84, -0.14, {r: 0.018, ry: 0.25, c: TOWEL_CREAM})
    b.box(0.116, 0.032, 0.086, 0.22, 0.74, -0.14, {ry: 0.25, c: TOWEL_STRIPE})
    b.box(0.116, 0.024, 0.086, 0.22, 0.94, -0.14, {ry: 0.25, c: TOWEL_STRIPE})
  })

  // 5. THE RAIN UMBRELLA (hand at world (-0.10, 1.08, -0.01), hub at (-0.22, 1.72, -0.46))
  const hx = -0.22, hy = 1.72, hz = -0.46
  const dx = -0.12, dy = 0.64, dz = -0.45
  const slen = Math.hypot(dx, dy, dz)
  const axU = dx / slen, ayU = dy / slen, azU = dz / slen
  const rlen = Math.hypot(azU, axU)
  const rx = -azU / rlen, ry = 0, rz = axU / rlen
  const fx = ayU * rz - azU * ry
  const fy = azU * rx - axU * rz
  const fz = axU * ry - ayU * rx

  const uPt = (lx, ly, lz) => [
    hx + lx * rx + ly * axU + lz * fx,
    hy + lx * ry + ly * ayU + lz * fy,
    hz + lx * rz + ly * azU + lz * fz,
  ]

  // Wooden shaft from top finial down through left hand (-0.80) into curved J-handle
  limb(b, [
    uPt(0,  0.18, 0),
    uPt(0,  0.00, 0),
    uPt(0, -0.80, 0),
    uPt(0, -0.93, 0.02),
    uPt(0, -0.96, 0.09),
    uPt(0, -0.88, 0.14),
  ], [0.012, 0.022, 0.020, 0.022, 0.022, 0.018], {n: 5, c: [WOOD_DARK, WOOD_MAIN]})

  // Brass top finial
  const fin = uPt(0, 0.13, 0)
  b.cyl(0.032, 0.06, fin[0], fin[1], fin[2], {r2: 0.012, n: 6, c: UMB_GOLD})

  // Eight-ribbed canopy with golden/cream outer panels, coral inner LINING, 8 thick ribs, and touching cyan beads!
  const N = 8
  const R_MID = 0.26, Y_MID = 0.04
  const R_OUT = 0.45, Y_OUT = -0.11
  const apex = uPt(0, 0.11, 0)
  const apexIn = uPt(0, 0.088, 0)

  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2
    const a1 = ((i + 1) / N) * Math.PI * 2
    const am = (a0 + a1) * 0.5

    const m0 = uPt(Math.sin(a0) * R_MID, Y_MID, Math.cos(a0) * R_MID)
    const m1 = uPt(Math.sin(a1) * R_MID, Y_MID, Math.cos(a1) * R_MID)
    const o0 = uPt(Math.sin(a0) * R_OUT, Y_OUT, Math.cos(a0) * R_OUT)
    const o1 = uPt(Math.sin(a1) * R_OUT, Y_OUT, Math.cos(a1) * R_OUT)
    const om = uPt(Math.sin(am) * (R_OUT * 0.94), Y_OUT + 0.02, Math.cos(am) * (R_OUT * 0.94))

    const m0i = uPt(Math.sin(a0) * R_MID, Y_MID - 0.018, Math.cos(a0) * R_MID)
    const m1i = uPt(Math.sin(a1) * R_MID, Y_MID - 0.018, Math.cos(a1) * R_MID)
    const o0i = uPt(Math.sin(a0) * R_OUT, Y_OUT - 0.016, Math.cos(a0) * R_OUT)
    const o1i = uPt(Math.sin(a1) * R_OUT, Y_OUT - 0.016, Math.cos(a1) * R_OUT)

    const panelCol = i % 2 === 0 ? UMB_GOLD : UMB_CREAM

    // Outer scalloped canopy (CCW from above)
    b.tri(apex, m0, m1, {c: panelCol})
    b.tri(m0, o0, om, {c: panelCol})
    b.tri(m0, om, m1, {c: i % 2 === 0 ? UMB_CREAM : UMB_GOLD})
    b.tri(m1, om, o1, {c: panelCol})

    // Inner contrasting coral lining (CCW from below)
    b.tri(apexIn, m1i, m0i, {c: UMB_LINING})
    b.tri(m0i, m1i, o0i, {c: UMB_LINING})
    b.tri(m1i, o1i, o0i, {c: UMB_LINING})

    // Thick wooden rib from hub to tip
    limb(b, [apex, m0, o0], [0.013, 0.013, 0.010], {n: 4, c: WOOD_DARK})

    // Hanging cyan raindrop bead physically touching the rib tip (zero float!)
    const beadTop = [o0[0], o0[1] - 0.050, o0[2]]
    const beadBot = [o0[0], o0[1] - 0.105, o0[2]]
    limb(b, [o0, beadTop, beadBot], [0.006, 0.022, 0.007], {
      n: 4,
      c: i % 2 === 0 ? BEAD_CYAN : BEAD_LIGHT,
    })
  }

  // Red lantern tassel charm hanging from the front-outer rib tip
  const frontTip = uPt(0, Y_OUT, R_OUT)
  limb(b, [
    frontTip,
    [frontTip[0], frontTip[1] - 0.055, frontTip[2]],
    [frontTip[0], frontTip[1] - 0.145, frontTip[2]],
    [frontTip[0], frontTip[1] - 0.195, frontTip[2]],
  ], [0.007, 0.026, 0.030, 0.010], {n: 5, c: [SKIN_DARK, SKIN_LIGHT]})
}
