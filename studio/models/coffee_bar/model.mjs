import {limb} from 'parts'

const PLINTH_DARK = '#1f232e'
const TEAL_DARK = '#1d5c59'
const TEAL_MID = '#2c827c'
const TEAL_FLUTE = '#54bfb1'
const WOOD_TOP = '#d99e62'
const WOOD_EDGE = '#b5783f'

const BRASS_LIGHT = '#f2b852'
const BRASS_MID = '#d98a36'
const BRASS_DARK = '#99531c'
const COPPER_DOME = '#e67d39'
const STEEL_DARK = '#343b47'
const GAUGE_FACE = '#faf5e6'
const FINIAL_GLOW = '#fff0b3'

const CUP_PINK = '#eb607e'
const CUP_YELLOW = '#f5cc42'
const CUP_MINT = '#bfe8de'
const CUP_WHITE = '#f5f2eb'

const CAKE_SPONGE = '#e8b068'
const CAKE_FROST = '#f7e6d4'
const CAKE_BERRY = '#d93d4f'
const GLASS_DOME = '#dff5f7'

export default b => {
  // 1. Dark weighted plinth base on y = 0 (1.66 x 0.085 x 0.64 m) + brass kick molding
  b.chamfer(1.66, 0.085, 0.64, 0, 0.042, 0, {r: 0.025, c: PLINTH_DARK})
  b.box(1.58, 0.024, 0.56, 0, 0.095, 0, {c: BRASS_MID})

  // 2. SOLID barrel-swelled counter body (narrow at top/bottom, swelling outward at the middle y = 0.47 m)
  b.chamfer(1.52, 0.25, 0.52, 0, 0.22, 0, {r: 0.04, c: TEAL_DARK})
  b.chamfer(1.62, 0.34, 0.60, 0, 0.47, 0, {r: 0.06, c: [TEAL_DARK, TEAL_MID]})
  b.chamfer(1.52, 0.25, 0.52, 0, 0.72, 0, {r: 0.04, c: TEAL_MID})

  // Nine swelled vertical flutes across the front (-z) bowing smoothly over the middle barrel swell
  for (let i = -4; i <= 4; i++) {
    const fx = i * 0.162
    limb(b, [
      [fx, 0.11, -0.265],
      [fx, 0.47, -0.322], // swells outward at the middle!
      [fx, 0.83, -0.265],
    ], [0.032, 0.044, 0.032], {n: 4, c: i % 2 === 0 ? TEAL_FLUTE : TEAL_MID})
  }
  // Matching swelled flutes on left & right ends (±x)
  for (const s of [-1, 1]) {
    for (const fz of [-0.11, 0.11]) {
      limb(b, [
        [s * 0.765, 0.11, fz],
        [s * 0.822, 0.47, fz],
        [s * 0.765, 0.83, fz],
      ], [0.028, 0.038, 0.028], {n: 4, c: TEAL_FLUTE})
    }
  }

  // Barista back service shelf & brass rail (+z back design!)
  b.box(1.18, 0.036, 0.09, 0, 0.46, 0.315, {c: WOOD_EDGE})
  b.box(1.22, 0.028, 0.028, 0, 0.22, 0.315, {c: BRASS_MID})

  // 3. Thick beveled warm wood countertop (exact counter surface y = 0.90 m)
  b.chamfer(1.74, 0.068, 0.70, 0, 0.870, 0, {r: 0.018, c: [WOOD_EDGE, WOOD_TOP]})

  // 4. BRASS COFFEE MACHINE LIKE A SMALL TEMPLE WITH SPOUTS AND GAUGES (left side, x = -0.46, y = 0.90..1.77 m)
  b.at(-0.46, 0.904, -0.02, 0, () => {
    // Stepped dark steel drip tray & brass grate
    b.chamfer(0.50, 0.06, 0.44, 0, 0.03, -0.02, {r: 0.015, c: STEEL_DARK})
    b.box(0.42, 0.018, 0.14, 0, 0.062, -0.15, {c: BRASS_DARK})

    // Tiered temple body, cornice, boiler drum & ribbed copper cupola dome
    b.lathe([
      [0.00, 0.06],
      [0.23, 0.06],
      [0.23, 0.28],
      [0.19, 0.34],
      [0.23, 0.38], // temple cornice
      [0.17, 0.43],
      [0.17, 0.58], // upper boiler drum
      [0.21, 0.63], // cupola cornice
      [0.18, 0.73], // temple dome
      [0.08, 0.82],
      [0.00, 0.83],
    ], 0, 0, 0.02, {n: 8, c: [BRASS_DARK, COPPER_DOME]})

    // Glowing temple finial crown reaching exact y = 1.77 m
    b.cyl(0.036, 0.044, 0, 0.848, 0.02, {r2: 0.012, n: 6, c: FINIAL_GLOW, glow: true})

    // Brass temple columns flanking the front bay
    for (const sx of [-1, 1]) {
      b.cyl(0.022, 0.32, sx * 0.18, 0.22, -0.15, {n: 6, c: BRASS_LIGHT})
    }

    // Two curved brass espresso spouts projecting over the drip tray + tiny espresso cups underneath
    for (const sx of [-1, 1]) {
      limb(b, [
        [sx * 0.10, 0.28, -0.16],
        [sx * 0.10, 0.27, -0.23],
        [sx * 0.10, 0.19, -0.24],
      ], [0.020, 0.018, 0.013], {n: 4, c: BRASS_LIGHT})
      b.cyl(0.034, 0.062, sx * 0.10, 0.10, -0.22, {r2: 0.040, n: 6, c: CUP_WHITE})
    }

    // Two round pressure gauges (brass bezel + cream dial + dark needle!)
    for (const gx of [-0.068, 0.068]) {
      b.cyl(0.044, 0.024, gx, 0.34, -0.195, {n: 7, rx: Math.PI / 2, c: BRASS_LIGHT})
      b.cyl(0.034, 0.028, gx, 0.34, -0.199, {n: 7, rx: Math.PI / 2, c: GAUGE_FACE})
      b.box(0.008, 0.028, 0.010, gx + 0.005, 0.345, -0.213, {rz: -0.55, c: STEEL_DARK})
    }
  })

  // 5. CUPS IN STACKS (center-right of counter, x = +0.06..+0.29)
  const stacks = [
    {x: 0.06, z: -0.06, count: 2, c: CUP_PINK},
    {x: 0.18, z:  0.04, count: 3, c: CUP_YELLOW},
    {x: 0.29, z: -0.08, count: 2, c: CUP_MINT},
  ]
  for (const st of stacks) {
    for (let k = 0; k < st.count; k++) {
      const cy = 0.904 + k * 0.076
      b.cyl(0.038, 0.074, st.x, cy + 0.037, st.z, {r2: 0.045, n: 6, c: st.c})
    }
  }

  // 6. CAKE DOME ON CERAMIC PEDESTAL (far right of counter, x = +0.58)
  b.at(0.58, 0.904, 0.00, 0, () => {
    b.lathe([
      [0.00, 0.00],
      [0.10, 0.00],
      [0.05, 0.06],
      [0.20, 0.11],
      [0.21, 0.125],
      [0.00, 0.125],
    ], 0, 0, 0, {n: 8, c: [CUP_MINT, CUP_WHITE]})

    // Two-layer frosted sponge cake with berries
    b.cyl(0.145, 0.095, 0, 0.172, 0, {n: 8, c: CAKE_SPONGE})
    b.cyl(0.150, 0.035, 0, 0.222, 0, {n: 8, c: CAKE_FROST})
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2
      b.box(0.026, 0.026, 0.026, Math.sin(a) * 0.06, 0.248, Math.cos(a) * 0.06, {ry: a, c: CAKE_BERRY})
    }

    // Clear glass cloche cake dome with top handle knob
    b.lathe([
      [0.195, 0.125],
      [0.195, 0.24],
      [0.165, 0.31],
      [0.095, 0.365],
      [0.000, 0.380],
    ], 0, 0, 0, {n: 8, c: GLASS_DOME, glass: true})
    b.cyl(0.028, 0.042, 0, 0.40, 0, {r2: 0.034, n: 6, c: GLASS_DOME, glass: true})
  })
}
