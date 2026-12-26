import {PI, tau, sin, cos, sunlit, shaded} from 'kit'

const BLUE = '#2c6fb4',
  BLUE_DK = shaded(BLUE, 0.18),
  BLUE_LT = sunlit(BLUE, 0.15),
  CREAM = '#eee6d3',
  CREAM_SH = shaded(CREAM, 0.13),
  RED = '#d83834',
  RED_DK = shaded(RED, 0.22),
  YELLOW = '#f2c135',
  YELLOW_DK = shaded(YELLOW, 0.16),
  GREEN = '#389e52',
  BTN_BLUE = '#2a6bc4',
  SILVER = '#bcc5cf',
  SILVER_DK = '#7d8794',
  SCREEN = '#15131a',
  PIXEL = '#ffd152',
  PIXEL_HI = '#fff4b3'

// Flat front-facing (-z) quad helper (2 tris, CCW when viewed from -z)
const quadFront = (b, x, y, z, w, h, o) => {
  const hw = w / 2,
    hh = h / 2
  b.tri([x - hw, y - hh, z], [x + hw, y - hh, z], [x + hw, y + hh, z], o)
  b.tri([x - hw, y - hh, z], [x + hw, y + hh, z], [x - hw, y + hh, z], o)
}

export default b => {
  // 1. Base platform (y = 0 .. 0.24), 2.26 x 1.50 m
  b.chamfer(2.26, 0.22, 1.50, 0, 0.11, 0, {r: 0.065, top: [0.97, 0.96], c: [BLUE_DK, BLUE]})
  b.chamfer(1.98, 0.07, 1.26, 0, 0.225, 0, {r: 0.025, c: BLUE_LT})

  // 2. Central Torso (y = 0.20 .. 1.08)
  b.chamfer(1.18, 0.86, 1.04, 0, 0.64, 0.02, {r: 0.05, top: [0.94, 0.84], c: [CREAM_SH, CREAM]})

  // Blue structural side pillars / frame straps (front & back)
  for (const s of [-1, 1]) {
    b.chamfer(0.22, 0.88, 0.22, s * 0.58, 0.63, -0.42, {r: 0.035, rx: -0.09, rz: s * 0.06, c: BLUE})
    b.chamfer(0.22, 0.88, 0.22, s * 0.58, 0.63, 0.44, {r: 0.035, rx: 0.09, rz: s * 0.06, c: BLUE})
    b.chamfer(0.23, 0.16, 0.96, s * 0.56, 1.01, 0.01, {r: 0.035, c: BLUE_LT})
    for (const [ry, rz] of [[0.32, -0.53], [0.88, -0.49]]) {
      b.box(0.042, 0.042, 0.025, s * 0.58, ry, rz, {c: BLUE_LT})
    }
    for (const [ry, rz] of [[0.32, 0.55], [0.88, 0.51]]) {
      b.box(0.042, 0.042, 0.025, s * 0.58, ry, rz, {c: BLUE_LT})
    }
  }

  // 3. Shoulder blocks (left & right, x = +-0.86)
  for (const s of [-1, 1]) {
    b.chamfer(0.46, 0.18, 0.92, s * 0.86, 0.27, 0.02, {r: 0.035, c: BLUE_DK})
    b.chamfer(0.38, 0.42, 0.78, s * 0.87, 0.50, 0.02, {r: 0.03, c: [CREAM_SH, CREAM]})
    b.chamfer(0.46, 0.42, 0.88, s * 0.86, 0.84, 0.02, {r: 0.065, top: [0.92, 0.92], c: [BLUE, BLUE_LT]})
    b.chamfer(0.08, 0.30, 0.34, s * 1.07, 0.78, 0.02, {r: 0.02, c: CREAM})
    b.cyl(0.10, 0.06, s * 1.10, 0.78, 0.02, {n: 8, rz: PI / 2, c: CREAM_SH})
    b.cyl(0.055, 0.07, s * 1.11, 0.78, 0.02, {n: 8, rz: PI / 2, c: CREAM})
  }

  // 4. Front Yellow Chest Plate & Pull Handle
  b.at(0, 0.71, -0.52, 0, () => {
    b.chamfer(0.78, 0.42, 0.10, 0, 0, 0, {r: 0.03, rx: -0.09, c: [YELLOW_DK, YELLOW]})
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        b.box(0.034, 0.034, 0.022, sx * 0.31, sy * 0.14, -0.048 - sy * 0.012, {c: YELLOW_DK})
      }
    }
    b.box(0.50, 0.12, 0.04, 0, 0.08, -0.045, {rx: -0.09, c: YELLOW_DK})
    for (const sx of [-1, 1]) {
      b.chamfer(0.095, 0.16, 0.18, sx * 0.21, 0.10, -0.10, {r: 0.022, rx: -0.09, c: YELLOW})
    }
    b.chamfer(0.52, 0.10, 0.10, 0, 0.04, -0.17, {r: 0.025, rx: -0.09, c: sunlit(YELLOW, 0.12)})
  })

  // 5. Three Front Buttons (Red, Green, Blue) in a dark recessed bezel
  b.chamfer(0.60, 0.16, 0.12, 0, 0.36, -0.52, {r: 0.02, rx: -0.09, c: SCREEN})
  const btnColors = [RED, GREEN, BTN_BLUE]
  for (let i = 0; i < 3; i++) {
    b.chamfer(0.165, 0.12, 0.12, (i - 1) * 0.182, 0.36, -0.56, {r: 0.022, rx: -0.09, c: btnColors[i]})
  }

  // 6. Back of Torso — intentional toy service hatch + vents + yellow latch
  b.chamfer(0.76, 0.56, 0.08, 0, 0.62, 0.52, {r: 0.025, rx: 0.09, c: BLUE_DK})
  b.chamfer(0.66, 0.46, 0.08, 0, 0.62, 0.54, {r: 0.02, rx: 0.09, c: CREAM})
  b.chamfer(0.18, 0.08, 0.06, 0, 0.80, 0.57, {r: 0.015, rx: 0.09, c: YELLOW})
  for (let i = 0; i < 3; i++) {
    b.box(0.42, 0.035, 0.03, 0, 0.48 + i * 0.08, 0.58 - i * 0.007, {rx: 0.09, c: SILVER_DK})
  }
  for (const sx of [-1, 1]) {
    b.box(0.038, 0.038, 0.025, sx * 0.26, 0.44, 0.59, {c: SILVER})
  }

  // 7. Red Ribbed Neck Rings (y = 1.03 .. 1.30)
  b.cyl(0.32, 0.28, 0, 1.16, 0.01, {n: 12, c: RED_DK})
  for (let i = 0; i < 3; i++) {
    b.ring(0.335, 0.044, 0, 1.09 + i * 0.072, 0.01, {n: 12, m: 5, rx: PI / 2, c: [RED_DK, RED]})
  }

  // 8. Head (y = 1.24 .. 2.08)
  b.chamfer(1.18, 0.84, 0.98, 0, 1.66, 0.01, {r: 0.14, c: [BLUE_DK, BLUE]})
  // Central raised crest band front-to-back
  b.chamfer(0.44, 0.10, 0.82, 0, 2.05, 0.01, {r: 0.035, c: BLUE_LT})
  // Brow and chin armor plates
  b.chamfer(0.56, 0.13, 0.14, 0, 1.99, -0.44, {r: 0.03, rx: 0.25, c: BLUE_LT})
  b.chamfer(0.52, 0.13, 0.14, 0, 1.33, -0.44, {r: 0.03, rx: -0.25, c: BLUE})
  for (const sx of [-1, 1]) {
    b.box(0.036, 0.036, 0.025, sx * 0.22, 1.99, -0.50, {c: BLUE_DK})
    b.box(0.036, 0.036, 0.025, sx * 0.20, 1.33, -0.50, {c: BLUE_DK})
  }

  // Cream face mask plate
  b.chamfer(0.92, 0.62, 0.18, 0, 1.66, -0.45, {r: 0.055, c: [CREAM_SH, CREAM]})
  // Dark visor screen
  b.chamfer(0.78, 0.34, 0.08, 0, 1.67, -0.52, {r: 0.03, c: SCREEN})

  // Square glowing pixel eyes (2-tri front quads sitting 0.01m proud of screen)
  const px = 0.035,
    step = 0.043,
    ez = -0.57
  // Left eye (-x): 5x5 pixel circle with upper-right cutout
  const leftEye = [
    [-1, 2], [0, 2], [1, 2],
    [-2, 1], [-1, 1], [0, 1], [2, 1],
    [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0],
    [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1],
    [-1, -2], [0, -2], [1, -2],
  ]
  for (const [gx, gy] of leftEye) {
    const hi = gx === -1 && gy === 1
    quadFront(b, -0.20 + gx * step, 1.67 + gy * step, ez, px, px, {c: hi ? PIXEL_HI : PIXEL, glow: true})
  }
  // Right eye (+x): cheerful winking arch ^
  const rightEye = [
    [-2, -1], [-1, 0], [0, 1], [1, 1], [2, 0], [3, -1],
  ]
  for (const [gx, gy] of rightEye) {
    quadFront(b, 0.16 + gx * step, 1.66 + gy * step, ez, px, px, {c: PIXEL, glow: true})
  }

  // Back of Head
  b.chamfer(0.44, 0.52, 0.10, 0, 1.66, 0.48, {r: 0.03, c: BLUE_LT})
  b.chamfer(0.28, 0.24, 0.06, 0, 1.66, 0.52, {r: 0.02, c: SILVER_DK})
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      b.box(0.032, 0.032, 0.025, sx * 0.10, 1.66 + sy * 0.08, 0.55, {c: SILVER})
    }
  }

  // 9. Two Silver Windup Keys — facing FRONT so both loops read clearly in silhouette!
  for (const s of [-1, 1]) {
    b.cyl(0.23, 0.12, s * 0.58, 1.66, 0.01, {n: 10, rz: PI / 2, c: BLUE_DK})
    b.cyl(0.18, 0.14, s * 0.67, 1.66, 0.01, {n: 10, rz: PI / 2, c: SILVER_DK})
    // Knurling teeth around silver drum (6 ridges)
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6
      b.box(0.12, 0.034, 0.034, s * 0.68, 1.66 + sin(a) * 0.185, 0.01 + cos(a) * 0.185, {rx: -a, c: SILVER})
    }
    // Silver central shaft + collar flange
    b.cyl(0.068, 0.26, s * 0.83, 1.66, 0.01, {n: 8, rz: PI / 2, c: SILVER})
    b.cyl(0.095, 0.06, s * 0.93, 1.66, 0.01, {n: 8, rz: PI / 2, c: SILVER_DK})
    // Center bridge joining shaft to both front-facing figure-8 loops
    b.chamfer(0.13, 0.14, 0.075, s * 1.00, 1.66, 0.01, {r: 0.02, c: SILVER})
    // Two real open torus loops in XY plane (holes face front -z / back +z!)
    for (const sy of [-1, 1]) {
      b.ring(0.115, 0.038, s * 1.00, 1.66 + sy * 0.135, 0.01, {n: 10, m: 5, c: [SILVER_DK, SILVER]})
    }
  }

  // 10. Red 3-pronged Chunky Crown on top (y = 2.04 .. 2.40)
  b.lathe(
    [[0.21, 0], [0.21, 0.05], [0.15, 0.08], [0.10, 0.11], [0.10, 0.16]],
    0, 2.04, 0.01, {n: 10, c: [RED_DK, RED]},
  )
  // Crown base bar + 3 chunky splayed beveled prongs
  b.chamfer(0.46, 0.11, 0.14, 0, 2.21, 0.01, {r: 0.025, c: [RED_DK, RED]})
  b.chamfer(0.14, 0.19, 0.14, 0, 2.31, 0.01, {r: 0.025, c: RED})
  for (const sx of [-1, 1]) {
    b.chamfer(0.14, 0.18, 0.14, sx * 0.19, 2.30, 0.01, {r: 0.025, rz: -sx * 0.18, c: RED})
  }
}
