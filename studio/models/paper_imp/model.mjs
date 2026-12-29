import {loft, limb} from 'parts'

const PAPER_BRIGHT = '#faf0d7'
const PAPER_MID = '#ebd8ae'
const PAPER_SHADE = '#d1b884'
const PAPER_CREASE = '#b59a64'
const INK_BLACK = '#151924'
const RULE_BLUE = '#6e8db5'
const STAMP_RED = '#d93e2e'
const STAMP_DARK = '#9e261c'
const SLIP_GOLD = '#d9a441'

export default b => {
  // 1. Pleated origami body sitting solidly on y = 0
  // Inner solid core so no gaps show between accordion pleats
  loft(b, [
    [0.00, 0.27, 0.25],
    [0.24, 0.24, 0.22],
    [0.52, 0.19, 0.17],
    [0.74, 0.11, 0.10],
  ], {n: 10, c: [PAPER_SHADE, PAPER_MID]})

  // 12 crisp radiating accordion pleats tapering cleanly into the pinched origami collar
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.13
    const ax = Math.sin(a), az = Math.cos(a)
    b.at(ax * 0.20, 0.37, az * 0.18, a, () => {
      b.slab([
        [-0.072, -0.37],
        [ 0.072, -0.37],
        [ 0.022,  0.37],
        [-0.022,  0.37],
      ], 0.11, 0, 0, 0.03, {
        rx: 0.19,
        c: i % 2 === 0 ? PAPER_BRIGHT : PAPER_SHADE,
      })
    })
  }

  // Printed ledger lines on the back pleats (+z)
  for (let i = 0; i < 3; i++) {
    const ly = 0.22 + i * 0.16
    const w = 0.32 - i * 0.06
    b.box(w, 0.012, 0.016, 0, ly, 0.27 - i * 0.045, {rx: 0.20, c: RULE_BLUE})
  }

  // Crisp origami folded collar where the sheet pinches at the neck
  b.slab([
    [-0.22,  0.00],
    [ 0.00, -0.11],
    [ 0.22,  0.00],
    [ 0.00,  0.08],
  ], 0.18, 0, 0.74, -0.02, {c: PAPER_SHADE})

  // 2. Folded diamond origami head (two angled V-folded halves with a sharp center ridge & folded corner flap)
  b.at(0, 1.07, -0.02, 0, () => {
    // Left angled plane of the folded diamond head
    b.slab([
      [ 0.00, -0.33],
      [-0.34,  0.00],
      [ 0.00,  0.33],
      [ 0.02,  0.00],
    ], 0.085, 0, 0, 0, {ry: -0.22, c: PAPER_BRIGHT})

    // Right angled plane of the folded diamond head
    b.slab([
      [ 0.00, -0.33],
      [-0.02,  0.00],
      [ 0.00,  0.33],
      [ 0.34,  0.00],
    ], 0.085, 0, 0, 0, {ry: 0.22, c: PAPER_MID})

    // Folded inner crease seam down the vertical center
    b.box(0.020, 0.62, 0.08, 0, 0, -0.02, {c: PAPER_CREASE})

    // Dog-eared folded corner flap on the upper-left edge
    b.slab([
      [-0.23,  0.11],
      [-0.35,  0.01],
      [-0.22, -0.02],
    ], 0.035, 0, 0, -0.052, {ry: -0.35, c: PAPER_SHADE})

    // --- FACE ---
    // Ink-blot left eye (-x): central blot + 7 radiating ink splatter rays (centered inside facet)
    b.at(-0.11, 0.03, -0.068, -0.22, () => {
      b.cyl(0.064, 0.022, 0, 0, 0, {n: 8, rx: Math.PI / 2, c: INK_BLACK})
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2 + 0.3
        const len = i % 2 === 0 ? 0.105 : 0.082
        b.box(0.016, len, 0.018, Math.cos(ang) * len * 0.52, Math.sin(ang) * len * 0.52, -0.004, {
          rz: ang - Math.PI / 2,
          c: INK_BLACK,
        })
      }
      // Paper-white glint inside the ink-blot eye
      b.box(0.020, 0.020, 0.016, 0.018, 0.018, -0.012, {c: PAPER_BRIGHT})
    })

    // Right eye (+x): crisp ink-brush dot
    b.at(0.11, 0.04, -0.068, 0.22, () => {
      b.cyl(0.032, 0.022, 0, 0, 0, {n: 7, rx: Math.PI / 2, c: INK_BLACK})
    })

    // Brushed calligraphic smile
    limb(b, [
      [-0.08, -0.10, -0.074],
      [-0.01, -0.15, -0.062],
      [ 0.07, -0.14, -0.068],
      [ 0.14, -0.08, -0.082],
    ], [0.012, 0.018, 0.016, 0.010], {n: 5, c: INK_BLACK})

    // --- BACK OF HEAD: printed ledger lines & red hanko stamp ---
    for (let i = 0; i < 5; i++) {
      const ly = -0.16 + i * 0.08
      const w = 0.42 - Math.abs(ly) * 1.15
      b.box(w, 0.011, 0.016, 0, ly, 0.066, {c: RULE_BLUE})
    }
    // Red square hanko stamp printed on the back of the folded head
    b.box(0.095, 0.095, 0.018, -0.08, -0.05, 0.072, {rz: 0.12, c: STAMP_RED})
    b.box(0.055, 0.055, 0.020, -0.08, -0.05, 0.073, {rz: 0.12, c: PAPER_BRIGHT})
    b.box(0.026, 0.026, 0.022, -0.08, -0.05, 0.074, {rz: 0.12, c: STAMP_RED})
  })

  // 3. Curved ink feeler rising from the top corner of the head (reaches y ~ 1.66m)
  limb(b, [
    [0.00, 1.38, -0.02],
    [0.01, 1.52, -0.01],
    [0.09, 1.62, -0.04],
    [0.21, 1.65, -0.08],
    [0.29, 1.61, -0.10],
  ], [0.024, 0.028, 0.030, 0.024, 0.016], {n: 6, c: INK_BLACK})

  // 4. Arms as continuous crisp folded paper strips (4-sided ribbon limbs with sharp origami bends)
  // Left arm (-x): raised folded strip holding a wet ink droplet
  limb(b, [
    [-0.14, 0.67, -0.04],
    [-0.36, 0.76, -0.13],
    [-0.54, 0.89, -0.21],
    [-0.59, 0.87, -0.23],
    [-0.58, 0.74, -0.23],
  ], [0.054, 0.050, 0.048, 0.042, 0.030], {n: 4, flat: 0.42, c: [PAPER_MID, PAPER_BRIGHT]})
  // Wet ink drip hanging cleanly from the folded paper finger tip
  limb(b, [
    [-0.58, 0.75, -0.23],
    [-0.58, 0.66, -0.23],
    [-0.58, 0.60, -0.23],
  ], [0.013, 0.036, 0.016], {n: 6, c: INK_BLACK})

  // Right arm (+x): folded paper strip curving forward in a lively wave
  limb(b, [
    [0.14, 0.65, -0.04],
    [0.32, 0.56, -0.14],
    [0.42, 0.44, -0.30],
    [0.36, 0.36, -0.44],
  ], [0.054, 0.050, 0.046, 0.030], {n: 4, flat: 0.45, c: [PAPER_SHADE, PAPER_BRIGHT]})

  // 5. Tail as a curled paper corner extending out the back (+z)
  limb(b, [
    [0.00, 0.14, 0.26],
    [0.00, 0.16, 0.40],
    [0.00, 0.28, 0.46],
    [0.00, 0.38, 0.40],
    [0.00, 0.36, 0.33],
  ], [0.085, 0.072, 0.056, 0.038, 0.018], {n: 4, flat: 0.22, c: [PAPER_SHADE, PAPER_BRIGHT]})

  // 6. Red wooden hanko stamp / scroll quiver strapped to the back-right shoulder
  b.at(0.24, 0.72, 0.22, 0, () => {
    b.cyl(0.072, 0.36, 0, 0, 0, {n: 8, rz: -0.34, rx: 0.14, c: [STAMP_DARK, STAMP_RED]})
    b.cyl(0.078, 0.05, -0.06, -0.16, -0.02, {n: 8, rz: -0.34, rx: 0.14, c: STAMP_DARK})
    b.box(0.024, 0.28, 0.016, 0.09, 0.22, 0.03, {rz: -0.40, c: PAPER_BRIGHT})
    b.box(0.022, 0.26, 0.016, 0.12, 0.21, 0.05, {rz: -0.26, c: STAMP_RED})
    b.box(0.020, 0.25, 0.016, 0.06, 0.23, 0.01, {rz: -0.32, c: SLIP_GOLD})
  })
}
