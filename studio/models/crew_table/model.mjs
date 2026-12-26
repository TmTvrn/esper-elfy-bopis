import {limb} from 'parts'

const IRON_DARK = '#252936'
const IRON_MID = '#3c4a61'
const IRON_LIGHT = '#5d6e87'
const BRASS = '#d49e44'

const WOOD_TOP = '#ebaa63'
const WOOD_EDGE = '#c47b3b'
const WOOD_UNDER = '#8f5226'

const SEAT_TEAL_TOP = '#4cd6be'
const SEAT_TEAL_SIDE = '#2da391'
const SEAT_ORANGE_TOP = '#f7a452'
const SEAT_ORANGE_SIDE = '#cf7429'

const PLATE_GRAY = '#8e98a8'
const PLATE_LIGHT = '#c2cad6'
const MUG_PINK = '#eb607e'
const MUG_YELLOW = '#f5cc42'
const FRUIT_GREEN = '#5ec962'
const FRUIT_CORAL = '#f06b59'
const FRUIT_GOLD = '#f5c242'

export default b => {
  // 1. Carved central cast-iron pedestal foot resting solidly on y = 0 up to tabletop underside (y = 0.71)
  b.lathe([
    [0.00, 0.00],
    [0.36, 0.00],
    [0.36, 0.04],
    [0.28, 0.08],
    [0.22, 0.14], // arm-hub collar
    [0.14, 0.22],
    [0.10, 0.34], // slender turned waist
    [0.13, 0.46], // carved bead molding
    [0.10, 0.56],
    [0.17, 0.66],
    [0.28, 0.73], // flared capital supporting tabletop
    [0.00, 0.73],
  ], 0, 0, 0, {n: 12, c: [IRON_DARK, IRON_MID]})

  // Brass decorative ring around the carved pedestal waist
  b.cyl(0.142, 0.032, 0, 0.46, 0, {n: 12, c: BRASS})
  b.cyl(0.245, 0.045, 0, 0.14, 0, {n: 12, c: IRON_DARK})

  // 2. Round wooden tabletop with beveled edge and underside apron (exact table height y = 0.775 m)
  b.lathe([
    [0.00, 0.71],
    [0.54, 0.71],
    [0.60, 0.73],
    [0.62, 0.755],
    [0.60, 0.775],
    [0.00, 0.775],
  ], 0, 0, 0, {n: 14, c: [WOOD_UNDER, WOOD_TOP]})

  // 3. Four stools on pure cantilevered cast-iron arms growing out from the central carved foot (exact seat height y = 0.48 m)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2
    const sx = Math.sin(a), sz = Math.cos(a)
    const isTeal = i % 2 === 0
    const topCol = isTeal ? SEAT_TEAL_TOP : SEAT_ORANGE_TOP
    const sideCol = isTeal ? SEAT_TEAL_SIDE : SEAT_ORANGE_SIDE

    // Curved cast-iron swing-arm growing smoothly from pedestal hub to stool column
    limb(b, [
      [sx * 0.18, 0.14, sz * 0.18],
      [sx * 0.46, 0.12, sz * 0.46],
      [sx * 0.72, 0.18, sz * 0.72],
      [sx * 0.81, 0.30, sz * 0.81],
      [sx * 0.81, 0.43, sz * 0.81],
    ], [0.056, 0.046, 0.042, 0.038, 0.042], {n: 6, c: [IRON_DARK, IRON_MID]})

    // Brass pivot collar under the stool seat
    b.cyl(0.052, 0.032, sx * 0.81, 0.415, sz * 0.81, {n: 8, c: BRASS})

    // Dished round stool seat (outer rim y = 0.495, gently dished concave center y = 0.468!)
    b.lathe([
      [0.00, 0.43],
      [0.14, 0.43],
      [0.19, 0.455],
      [0.20, 0.485],
      [0.17, 0.495],
      [0.09, 0.475],
      [0.00, 0.468],
    ], sx * 0.81, 0, sz * 0.81, {n: 10, c: [sideCol, topCol]})
  }

  // 4. Cups and plates on the tabletop (y = 0.775..0.89 m)
  b.lathe([
    [0.00, 0.775],
    [0.14, 0.775],
    [0.20, 0.800],
    [0.18, 0.806],
    [0.12, 0.788],
    [0.00, 0.788],
  ], 0.02, 0, -0.02, {n: 9, c: [PLATE_GRAY, PLATE_LIGHT]})

  // Three colorful snacks/fruit on the plate (low-poly faceted spheres, reaches y ~ 0.885 m)
  b.ball(0.048, -0.04, 0.832, -0.04, {detail: 0, c: FRUIT_CORAL})
  b.ball(0.046,  0.07, 0.830, -0.05, {detail: 0, c: FRUIT_GREEN})
  b.ball(0.046,  0.02, 0.832,  0.05, {detail: 0, c: FRUIT_GOLD})

  // Coral-pink mug with handle
  b.at(-0.24, 0.775, -0.18, 0.6, () => {
    b.cyl(0.042, 0.095, 0, 0.048, 0, {n: 7, c: MUG_PINK})
    b.cyl(0.034, 0.015, 0, 0.092, 0, {n: 7, c: '#4a2b1d'})
    b.box(0.014, 0.055, 0.032, 0.048, 0.050, 0, {c: MUG_PINK})
  })

  // Sunny-yellow mug with handle
  b.at(0.26, 0.775, -0.14, -0.8, () => {
    b.cyl(0.042, 0.095, 0, 0.048, 0, {n: 7, c: MUG_YELLOW})
    b.cyl(0.034, 0.015, 0, 0.092, 0, {n: 7, c: '#4a2b1d'})
    b.box(0.014, 0.055, 0.032, 0.048, 0.050, 0, {c: MUG_YELLOW})
  })
}
