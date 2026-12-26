import {limb} from 'parts'

const MINT = '#bce8d5'
const MINT_SH = '#96ccb5'
const PINK = '#f5b5ad'
const PINK_SH = '#d9938b'
const WHITE = '#faf7f0'
const WHITE_SH = '#e3ddd0'
const WICKER = '#c98c4d'
const WICKER_DARK = '#8f5b28'
const WICKER_HI = '#deaa6f'
const BOTTLE = '#74e0eb'
const BOTTLE_SH = '#49b8c7'
const CORK = '#b8834f'
const CRUST = '#dba052'
const CRUST_DARK = '#b0762e'
const BERRY = '#9c2448'
const YELLOW = '#f5cc47'
const CORAL = '#eb6b5e'
const LEAF = '#4ca65b'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

export default b => {
  // === CHECKERED PICNIC BLANKET WITH FOLDS & DOG-EARED CORNER (floor y = 0.00) ===
  const N = 4
  const half = 1.23
  const thick = 0.016
  const coords = [-half, -0.615, 0, 0.615, half]
  const yAt = (iz, ix) => {
    // Gentle lawn undulation + fold ridge along diagonal
    const ripple = [
      [0.002, 0.016, 0.006, 0.020, 0.004],
      [0.014, 0.028, 0.012, 0.010, 0.018],
      [0.006, 0.018, 0.004, 0.024, 0.008],
      [0.022, 0.008, 0.020, 0.014, 0.004],
      [0.004, 0.016, 0.008, 0.002, 0.012],
    ][iz][ix]
    return ripple
  }

  const top = coords.map((z, iz) => coords.map((x, ix) => [x, yAt(iz, ix) + thick, z]))
  const bot = coords.map((z, iz) => coords.map((x, ix) => [x, yAt(iz, ix), z]))

  const cellCol = (iz, ix) => {
    const s = (iz + ix) % 2
    if (s === 0) return [WHITE, WHITE_SH]
    return iz % 2 === 0 ? [PINK, PINK_SH] : [MINT, MINT_SH]
  }

  for (let iz = 0; iz < N; iz++) {
    for (let ix = 0; ix < N; ix++) {
      const [col, colSh] = cellCol(iz, ix)
      // Dog-eared front-left corner (iz = 0, ix = 0): fold diagonally back onto blanket!
      if (iz === 0 && ix === 0) {
        const A = top[0][1], B = top[1][0], C = top[1][1]
        const Ab = bot[0][1], Bb = bot[1][0], Cb = bot[1][1]
        b.tri(A, C, B, {c: col})
        b.tri(Ab, Bb, Cb, {c: colSh})
        // Folded dog-ear flap resting lifted back over the blanket (visible from above!)
        const tipT = [-0.74, 0.095, -0.74]
        const tipB = [-0.74, 0.095 - thick, -0.74]
        b.tri(A, tipT, B, {c: PINK_SH})
        b.tri(Ab, Bb, tipB, {c: col})
        quad(b, A, tipT, tipB, Ab, PINK_SH)
        quad(b, tipT, B, Bb, tipB, PINK_SH)
        continue
      }
      const p00 = top[iz][ix], p10 = top[iz][ix + 1]
      const p01 = top[iz + 1][ix], p11 = top[iz + 1][ix + 1]
      const b00 = bot[iz][ix], b10 = bot[iz][ix + 1]
      const b01 = bot[iz + 1][ix], b11 = bot[iz + 1][ix + 1]
      quad(b, p00, p10, p11, p01, col)
      quad(b, b00, b01, b11, b10, colSh)
    }
  }
  // Outer border thickness edges
  for (let i = 0; i < N; i++) {
    if (i > 0) quad(b, top[0][i + 1], top[0][i], bot[0][i], bot[0][i + 1], PINK_SH)
    quad(b, top[N][i], top[N][i + 1], bot[N][i + 1], bot[N][i], MINT_SH)
    if (i > 0) quad(b, top[i][0], top[i + 1][0], bot[i + 1][0], bot[i][0], WHITE_SH)
    quad(b, top[i + 1][N], top[i][N], bot[i][N], bot[i + 1][N], WHITE_SH)
  }

  // === WOVEN PICNIC BASKET WITH LID STANDING OPEN ===
  b.at(0.50, 0.02, 0.34, -0.25, () => {
    b.box(0.56, 0.08, 0.38, 0, 0.04, 0, {c: WICKER_DARK})
    b.box(0.60, 0.10, 0.41, 0, 0.13, 0, {c: WICKER})
    b.box(0.63, 0.09, 0.44, 0, 0.22, 0, {c: WICKER_HI})
    // Interior recess + folded picnic napkins & bread peeking inside
    b.box(0.56, 0.04, 0.37, 0, 0.265, 0, {c: '#4d3017'})
    b.box(0.58, 0.028, 0.08, 0, 0.268, -0.20, {c: WHITE})
    b.box(0.32, 0.11, 0.022, 0.04, 0.21, -0.228, {c: PINK, rx: -0.14})
    b.box(0.24, 0.075, 0.16, -0.12, 0.285, 0.02, {c: CRUST, ry: 0.2})
    // Basket lid hinged FLUSH to rear rim (+z = 0.21, y = 0.265) standing open at ~68°!
    for (const sx of [-0.18, 0.18]) {
      b.box(0.045, 0.036, 0.045, sx, 0.265, 0.215, {c: WICKER_DARK})
    }
    b.box(0.63, 0.036, 0.42, 0, 0.44, 0.29, {c: WICKER, rx: -1.18})
    b.box(0.57, 0.020, 0.36, 0, 0.44, 0.272, {c: WHITE, rx: -1.18})
    // Tall arched woven basket handle (reaches y ≈ 0.63 m)
    limb(b, [
      [-0.31, 0.24, 0],
      [-0.27, 0.48, 0],
      [0, 0.61, 0],
      [0.27, 0.48, 0],
      [0.31, 0.24, 0],
    ], [0.020, 0.022, 0.024, 0.022, 0.020], {n: 5, c: WICKER_DARK})
  })

  // === AQUA GLASS PICNIC BOTTLE ===
  b.lathe([
    [0.095, 0.00],
    [0.105, 0.16],
    [0.095, 0.24],
    [0.042, 0.31],
    [0.042, 0.40],
    [0.052, 0.415],
  ], -0.44, 0.02, 0.32, {n: 8, c: [BOTTLE_SH, BOTTLE]})
  b.cyl(0.106, 0.09, -0.44, 0.14, 0.32, {n: 8, c: WHITE})
  b.cyl(0.034, 0.055, -0.44, 0.445, 0.32, {n: 7, c: CORK})

  // === TWO PICNIC CUPS ===
  const cups = [
    {x: -0.68, z: -0.02, c: CORAL, ry: 0.4},
    {x: -0.22, z: -0.08, c: YELLOW, ry: -0.6},
  ]
  for (const cp of cups) {
    b.at(cp.x, 0.025, cp.z, cp.ry, () => {
      b.cyl(0.068, 0.135, 0, 0.068, 0, {r2: 0.058, n: 8, c: cp.c})
      b.cyl(0.055, 0.016, 0, 0.132, 0, {n: 7, c: '#54301b'})
      b.box(0.045, 0.075, 0.020, 0.075, 0.072, 0, {c: cp.c})
    })
  }

  // === HALF A BERRY PIE ON A CREAM PLATE ===
  b.at(0.14, 0.025, -0.36, 0.35, () => {
    b.cyl(0.27, 0.028, 0, 0.014, 0, {r2: 0.24, n: 10, c: WHITE})
    const rPie = 0.215
    const hPie = 0.092
    const segs = 6
    const cTop = [0, hPie + 0.024, 0]
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI
      const a1 = ((i + 1) / segs) * Math.PI
      const t0 = [Math.cos(a0) * rPie, hPie + 0.024, Math.sin(a0) * rPie]
      const t1 = [Math.cos(a1) * rPie, hPie + 0.024, Math.sin(a1) * rPie]
      const b0 = [Math.cos(a0) * (rPie - 0.025), 0.026, Math.sin(a0) * (rPie - 0.025)]
      const b1 = [Math.cos(a1) * (rPie - 0.025), 0.026, Math.sin(a1) * (rPie - 0.025)]
      // Berry pie top surface (visible from above!)
      b.tri(cTop, t1, t0, {c: BERRY})
      // Golden crust outer rim wall (visible from outside!)
      quad(b, t0, t1, b1, b0, CRUST)
    }
    // Flat cut face showing deep ruby-berry filling + golden bottom crust
    quad(b, [-rPie, hPie + 0.024, 0], [rPie, hPie + 0.024, 0], [rPie - 0.025, 0.026, 0], [-(rPie - 0.025), 0.026, 0], BERRY)
    // Crisscrossing golden lattice crust strips
    b.box(0.36, 0.018, 0.032, 0, hPie + 0.032, 0.068, {c: CRUST})
    b.box(0.26, 0.018, 0.032, 0, hPie + 0.032, 0.14, {c: CRUST})
    b.box(0.032, 0.018, 0.18, -0.07, hPie + 0.034, 0.095, {c: CRUST_DARK})
    b.box(0.032, 0.018, 0.18, 0.07, hPie + 0.034, 0.095, {c: CRUST_DARK})
  })

  // === FRESH FRUIT (APPLE, ORANGE, PEAR/MELON CLUSTER ON PLATE) ===
  b.at(-0.46, 0.025, -0.58, -0.2, () => {
    b.cyl(0.19, 0.022, 0, 0.011, 0, {r2: 0.165, n: 8, c: WHITE})
    // Red apple
    b.ball(0.068, -0.055, 0.075, -0.03, {c: '#e04141', detail: 0})
    b.box(0.012, 0.035, 0.012, -0.055, 0.145, -0.03, {c: WICKER_DARK})
    b.box(0.042, 0.012, 0.024, -0.032, 0.145, -0.03, {c: LEAF, rz: 0.35})
    // Bright citrus orange
    b.ball(0.062, 0.065, 0.072, -0.02, {c: '#f59527', detail: 0})
    // Green pear / lime
    b.ball(0.058, 0.005, 0.068, 0.068, {c: '#8cc947', s: [0.9, 1.15, 0.9], detail: 0})
  })
}
