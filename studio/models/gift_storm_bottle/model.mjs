import {loft, limb} from 'parts'

const GLASS = '#d2ecff'
const SEA = '#1f5e8a'
const SEA_HI = '#2d82b0'
const FOAM = '#e6f7ff'
const CLOUD = '#727ba3'
const CLOUD_HI = '#939cc4'
const CLOUD_DARK = '#4d5478'
const BROW = '#2a2e47'
const WHITE = '#ffffff'
const BOLT = '#ffe24a'
const RAIN = '#75d8ff'
const CORK = '#bd8346'
const CORK_DARK = '#8f5d2b'
const WIRE = '#d49e44'
const WIRE_DARK = '#9e6f24'
const TAG = '#e85d75'

export default b => {
  // === SMALL STORMY SEA AT BOTTOM OF BOTTLE (y = 0.006 to 0.036) ===
  b.cyl(0.056, 0.024, 0, 0.018, 0, {n: 12, c: SEA})
  b.cyl(0.055, 0.006, 0, 0.031, 0, {n: 12, c: SEA_HI})
  // Choppy little wave crests & rain splash ripples
  b.box(0.030, 0.009, 0.014, -0.020, 0.035, -0.018, {c: SEA_HI, rz: 0.25, ry: 0.3})
  b.box(0.028, 0.008, 0.012, 0.022, 0.034, 0.014, {c: SEA_HI, rz: -0.25, ry: -0.4})
  b.box(0.022, 0.005, 0.008, -0.020, 0.040, -0.018, {c: FOAM, rz: 0.25, ry: 0.3})
  b.box(0.020, 0.005, 0.008, 0.022, 0.039, 0.014, {c: FOAM, rz: -0.25, ry: -0.4})
  // Tiny splash rings where rain lands
  b.cyl(0.009, 0.003, -0.026, 0.035, 0.012, {n: 6, c: FOAM})
  b.cyl(0.009, 0.003, 0.024, 0.035, -0.020, {n: 6, c: FOAM})

  // === CROSS LITTLE THUNDERCLOUD INSIDE (y = 0.100 to 0.156) ===
  b.ball(0.026, 0.000, 0.132, 0.002, {c: CLOUD_HI, s: [1.15, 0.96, 0.95], detail: 0})
  b.ball(0.022, -0.028, 0.122, -0.002, {c: CLOUD, s: [1.0, 0.92, 0.95], detail: 0})
  b.ball(0.021, 0.028, 0.120, 0.002, {c: CLOUD, s: [1.0, 0.90, 0.95], detail: 0})
  b.ball(0.019, -0.014, 0.114, 0.014, {c: CLOUD_DARK, detail: 0})
  b.ball(0.019, 0.016, 0.114, -0.010, {c: CLOUD_DARK, detail: 0})

  // === CROSS FACE: FURROWED BROWS, BRIGHT EYES & GRUMPY MOUTH (-z) ===
  // Two bright eyes
  for (const s of [-1, 1]) {
    b.box(0.009, 0.009, 0.006, s * 0.013, 0.126, -0.027, {c: WHITE})
    b.box(0.005, 0.005, 0.007, s * 0.012, 0.125, -0.028, {c: BROW})
    // Angry slanted eyebrows (\ /)
    b.box(0.016, 0.0055, 0.008, s * 0.014, 0.135, -0.029, {c: BROW, rz: s * 0.42})
  }
  // Grumpy downturned frown (clearly visible in front of cloud puff)
  b.box(0.020, 0.005, 0.007, 0, 0.114, -0.034, {c: BROW})
  b.box(0.008, 0.005, 0.007, -0.011, 0.111, -0.033, {c: BROW, rz: 0.62})
  b.box(0.008, 0.005, 0.007, 0.011, 0.111, -0.033, {c: BROW, rz: -0.62})

  // === LIGHTNING BOLT WITH REAL 3D THICKNESS (y = 0.042 to 0.106) ===
  b.box(0.015, 0.032, 0.011, -0.003, 0.092, -0.002, {c: BOLT, glow: true, rz: -0.35})
  b.box(0.026, 0.011, 0.011, 0.002, 0.075, -0.002, {c: BOLT, glow: true, rz: 0.12})
  b.box(0.012, 0.036, 0.010, 0.001, 0.056, -0.002, {c: BOLT, glow: true, rz: -0.38})

  // === FALLING RAINDROPS LANDING IN THE SEA ===
  const drops = [
    [-0.028, 0.084, -0.018],
    [-0.026, 0.052, 0.012],
    [0.026, 0.088, 0.016],
    [0.024, 0.054, -0.020],
    [-0.004, 0.070, 0.028],
    [0.030, 0.068, -0.002],
  ]
  for (const [dx, dy, dz] of drops) {
    b.cyl(0.0042, 0.012, dx, dy, dz, {n: 5, c: RAIN})
  }

  // === TAPERED CORK STOPPER (y = 0.184 to 0.228) ===
  loft(b, [
    [0.184, 0.020, 0.020],
    [0.200, 0.022, 0.022],
    [0.226, 0.026, 0.026],
    [0.228, 0.022, 0.022],
  ], {n: 10, c: [CORK_DARK, CORK]})

  // === BRASS WIRE BAIL HOLDING THE CORK ===
  // Wire neck collar
  b.cyl(0.032, 0.006, 0, 0.174, 0, {n: 12, c: WIRE})
  // Wire bail arching up and over the cork top (left-to-right arch + cross strap)
  limb(b, [
    [-0.031, 0.174, 0],
    [-0.033, 0.206, 0],
    [-0.024, 0.232, 0],
    [0.000, 0.235, 0],
    [0.024, 0.232, 0],
    [0.033, 0.206, 0],
    [0.031, 0.174, 0],
  ], [0.0028, 0.0028, 0.0028, 0.0028, 0.0028, 0.0028, 0.0028], {n: 4, c: WIRE})
  // Wire cap disc on top of cork + side clasp latch
  b.cyl(0.012, 0.003, 0, 0.230, 0, {n: 8, c: WIRE})
  b.box(0.008, 0.014, 0.012, 0.034, 0.172, 0, {c: WIRE_DARK})
  // Small coral neck tag dangling cleanly outside the glass shoulder
  b.box(0.003, 0.016, 0.003, -0.032, 0.168, -0.014, {c: WIRE, rz: -0.35})
  b.box(0.013, 0.018, 0.004, -0.042, 0.156, -0.024, {c: TAG, rz: 0.28, ry: 0.55})

  // === CLEAR APOTHECARY GLASS BOTTLE SHELL (floor at y = 0.00) ===
  loft(b, [
    [0.000, 0.054, 0.054],
    [0.010, 0.064, 0.064],
    [0.068, 0.070, 0.070],
    [0.146, 0.062, 0.062],
    [0.168, 0.030, 0.030],
    [0.188, 0.028, 0.028],
    [0.194, 0.033, 0.033],
    [0.198, 0.028, 0.028],
  ], {n: 12, c: GLASS, glass: true})
}
