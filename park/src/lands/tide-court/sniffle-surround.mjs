// Around the Sniffle cabinet: the Splash Targets trim, prize shelving, sunlit deck, lagoon backdrop and bunting.
import {sin, cos, ctx} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildSniffleSurround({
  useBatch,
  paint,
  box,
  mist,
  pipe,
  brass,
  sides,
  spin,
  copper,
  gold,
  sun,
  bead,
  sparkle,
  white,
  blue,
  hose,
  aqua,
  useFrame,
  berry,
  cream,
  plum,
  pink,
  ink,
  face,
  seeThrough,
  arc,
  shade,
  drop,
  shell,
  disc,
  colour,
  dapple,
  pi,
  mount,
  glass,
  group,
  dapples,
  guest,
}) {
  useBatch(paint)

  // Keep the existing target pivots and shot. Trim the Splash Targets basin, corner bolsters,
  // glowing splash jet, red/green target enamel accents, and overhead amber score abacus.
  box(-2.75, 0.882, 0.49, 2.086, 0.04, 0.043, 0x1b3699, 0x6ca8ff)
  box(-2.75, 0.9, 0.49, 2.083, 0.009, 0.047, 0xbcdbff, mist)
  box(-2.75, 0.855, 0.512, 2.06, 0.016, 0.014, 0x6be028, 0xb8ff48)
  pipe(
    [
      [-3.77, 0.891, -0.281],
      [-3.77, 1.74, -0.281],
      [-3.702, 1.82, -0.281],
      [-3.632, 1.845, -0.281],
      [-1.851, 1.845, -0.281],
      [-1.759, 1.77, -0.281],
      [-1.759, 0.888, -0.281],
    ],
    0.017,
    brass,
  )
  for (const s of sides) {
    spin(-2.75 + s * 1.01, 1.72, -0.281, [[-0.025, 0.032, 0.032, copper], [0, 0.038, 0.038, gold], [0.025, 0.032, 0.032, sun]], 7)
    // Corner brass & lime bumpers framing the basin without touching the SPLASH TARGETS sign.
    box(-2.75 + s * 1.065, 0.78, 0.485, 0.088, 0.22, 0.072, 0x1d2b78, 0x456ee0)
    box(-2.75 + s * 1.065, 0.896, 0.495, 0.098, 0.026, 0.082, copper, sun)
    bead(-2.75 + s * 1.065, 0.76, 0.526, 0.024, 0.024, 0.014, gold, sun, 6)
  }
  for (let j = 0; j < 8; j++) {
    const x = -3.52 + j * 0.157 + (j > 4 ? 0.326 : 0)
    bead(x, 1.845, -0.281, 0.075, 0.082, 0.075, j > 4 ? 0xe6384d : 0xd97418, j > 4 ? 0xff94a8 : 0xffe466, 8)
    sparkle(x - 0.022, 1.878, -0.204, 0.028, white)
  }
  for (const s of sides) {
    for (const k of [1, 2]) {
      const p = [-2.03 + (0.171 * s) / k, 1.732 - 0.102 / k, -0.229]
      pipe([[-2.03 + s * 0.067, 1.513, -0.235], p], 0.023, 0x91cf22)
      bead(...p, 0.041, 0.041, 0.039, 0x58b81a, 0xe8ff44)
    }
    bead(-2.03 + s * 0.022, 1.392, -0.12, 0.012, 0.012, 0.013, white)
    box(-2.75 + 1.114 * s, 0.336, 0.474, 0.065, 0.664, 0.012, 0x201e58, 0x3257a9)
  }
  // Crimson-coral faceted starburst spikes & wet splash sparkle around the left hit target.
  for (let k = 0; k < 5; k++) {
    const a = -0.85 + k * 0.42
    pipe([[-3.47, 1.34, -0.24], [-3.47 + 0.23 * sin(a), 1.34 + 0.25 * cos(a), -0.22]], 0.021, [0xe82a3c, 0xff6258, 0xffa890], 5)
  }
  sparkle(-3.45, 1.36, -0.16, 0.048, white)
  pipe([[-2.75, 1.012, 0.493], [-2.75, 1.081, -0.014]], 0.062, [blue, 0x164290, 0x252055, 0x3b62ba, 0x3356b4], 8)
  for (const z of [0.412, 0.347, 0.12])
    pipe([[-2.75, 1.084 - z * 0.13, z], [-2.75, 1.08 - z * 0.13, z + 0.035]], 0.073, 0xaeef29, 9)
  for (let i = 0; i < 11; i++) {
    const a = (i * tau) / 11,
      r = 0.14 + 0.062 * sin(i * 7)
    pipe(
      [
        [-2.75, 1.065, -0.207],
        [-2.75 + r * 0.65 * cos(a), 1.105 + r * 0.68 * sin(a), -0.135],
        [-2.75 + r * cos(a), 1.06 + r * sin(a), -0.096],
      ],
      0.013,
      hose,
      4,
    )
    if (i % 2 === 0) bead(-2.75 + r * cos(a), 1.068 + r * sin(a), -0.088, 0.014, 0.018, 0.014, aqua, white, 5)
  }

  // Right-edge prize shelving: lower Cabinet 13 window boxes, eye-level glowing stoppered
  // pastel-water specimen jars, upper pastel vials, scalloped umbrella blister cards & warm underlighting.
  useFrame((x, y, z) => [2.75 - z, y, 0.25 + x])
  for (const [y, h] of [[0.882, 0.035], [1.232, 0.034], [1.568, 0.03], [1.85, 0.02], [0.37, 0.025], [0.122, 0.02]]) {
    box(0.603, y, -0.169, 1.065, h, 0.352, 0x56244c, berry)
    box(0.603, y, 0.014, 1.067, h + 0.009, 0.03, copper, sun)
    box(0.603, y + 0.019, 0.023, 1.068, 0.006, 0.02, cream)
    // Warm glowing under-shelf LED strip illuminating the merchandise below.
    if (y > 0.8) box(0.603, y - h * 0.55, -0.05, 1.02, 0.009, 0.032, sun, white)
  }
  // Tiny cream price/category icon tabs mounted on the chamfered brass shelf noses.
  for (const [py, ic] of [[0.882, 0xffe14a], [1.232, 0x34d8ff], [1.568, 0xff96c8], [1.85, 0xffc83c]]) {
    box(0.6, 0.003 + py, 0.034, 0.11, 0.052, 0.012, cream, white)
    bead(0.6, 0.003 + py, 0.043, 0.017, 0.017, 0.008, ic, sun, 6)
  }
  box(0.599, 1.22, -0.268, 1.067, 0.96, 0.035, plum, 0x903d6c)
  const jarHues = [0x58f2ff, 0xc896ff, 0xff8ec8, 0x8effc2]
  const cloudHues = [0xf4fbff, 0xb2b8d8, 0xffccf0, 0xe8fff0]
  for (let j = 0; j < 4; j++) {
    const u = 0.207 + j * 0.262
    const hue = [pink, 0x6fceff, 0xffc044, 0xb797ff][j]
    // Bottom visible tier (y = 0.903): plum Cabinet 13 window boxes with shawl dolls, lime bows & key seals.
    {
      const y = 0.903
      box(u, y + 0.13, -0.174, 0.228, 0.26, 0.021, berry, plum)
      for (const s of sides) {
        box(u + s * 0.104, y + 0.131, -0.081, 0.021, 0.261, 0.164, berry, 0xac255d)
        box(u + s * 0.101, y + 0.126, 0.004, 0.008, 0.217, 0.009, copper, sun)
        box(u, y + 0.132 + s * 0.112, -0.081, 0.225, 0.041, 0.162, plum, 0xc23065)
        pipe(
          [[u, y + 0.26, -0.096], [u + s * 0.044, y + 0.291, -0.095], [u + s * 0.063, y + 0.279, -0.095], [u, y + 0.259, -0.095]],
          0.009,
          0xceec44,
          4,
        )
      }
      const col = [0x9796eb, 0x8ebfdc, 0xc7a2ec, 0x88bbe5][j]
      spin(
        u,
        y,
        -0.087,
        [
          [0.04, 0.053, 0.041, berry],
          [0.064, 0.057, 0.047, hue],
          [0.11, 0.035, 0.03, hue],
          [0.114, 0.058, 0.042, cream],
          [0.142, 0.034, 0.027, sun],
        ],
        6,
      )
      bead(u, y + 0.161, -0.08, 0.064, 0.059, 0.049, col, 0xe7dcff, 7)
      for (const s of sides) {
        bead(u + 0.023 * s, y + 0.167, -0.034, 0.011, 0.015, 0.009, ink)
        bead(u + 0.057 * s, y + 0.132, -0.061, 0.017, 0.033, 0.021, col)
        bead(u + 0.022 * s, y + 0.04, -0.063, 0.019, 0.019, 0.025, 0x847e9e)
        face([[u, y + 0.117, -0.033], [u + 0.025 * s, y + 0.092, -0.022], [u + 0.057 * s, y + 0.135, -0.039]], [cream, 0xc56c58, white])
      }
      seeThrough(() =>
        face([[u - 0.1, y + 0.04, 0.003], [u + 0.1, y + 0.04, 0.003], [u + 0.1, y + 0.22, 0.003], [u - 0.1, y + 0.22, 0.003]], 0x9c84d9),
      )
      pipe(arc(u + 0.082, y + 0.059, 0.02, 0.017, 0.017, 0, tau, 6), 0.005, 0xeaff67, 4)
      box(u + 0.082, y + 0.032, 0.02, 0.009, 0.033, 0.009, 0xeaff67)
      box(u + 0.069, y + 0.02, 0.02, 0.021, 0.008, 0.009, 0xeaff67)
    }
    // Eye-level middle tier (y = 1.252..1.55): glowing stoppered pastel-water specimen jars with smiling storm clouds!
    {
      const jy = 1.362,
        jz = -0.095,
        jCol = jarHues[j],
        cCol = cloudHues[j]
      // Gilded coaster base & glowing pastel-water liquid pool inside the flask.
      spin(u, 1.252, jz, [[0, 0.076, 0.076, copper], [0.016, 0.072, 0.072, gold], [0.024, 0.058, 0.058, sun]], 8)
      spin(
        u,
        jy,
        jz,
        [[-0.084, 0, 0, shade(jCol, 0.72)], [-0.068, 0.082, 0.082, jCol], [-0.018, 0.094, 0.094, shade(jCol, 1.18)], [-0.012, 0, 0, white]],
        9,
      )
      // Smiling miniature storm cloud suspended in the glowing pastel water.
      for (let i = -1; i <= 1; i++) bead(u + 0.034 * i, jy + 0.012 + (i === 0 ? 0.018 : 0), jz + 0.014, 0.032, 0.028, 0.026, cCol, white, 6)
      for (const s of sides) bead(u + 0.018 * s, jy + 0.016, jz + 0.042, 0.006, 0.008, 0.006, ink)
      if (j % 2)
        pipe([[u, jy - 0.01, jz + 0.035], [u - 0.012, jy - 0.032, jz + 0.035], [u + 0.01, jy - 0.048, jz + 0.035]], 0.006, 0xffe44a, 4)
      else drop(u, jy - 0.034, jz + 0.036, 0.014, aqua, white)
      // Beveled translucent round glass flask shell, curved specular glint, brass neck clamp & cork stopper.
      seeThrough(() => bead(u, jy, jz, 0.104, 0.108, 0.104, 0xb8f0ff, white, 9))
      pipe([[u - 0.068, jy - 0.032, jz + 0.076], [u - 0.076, jy + 0.018, jz + 0.078], [u - 0.052, jy + 0.058, jz + 0.072]], 0.007, white, 4)
      spin(
        u,
        jy,
        jz,
        [
          [0.095, 0.046, 0.046, mist],
          [0.116, 0.042, 0.042, gold],
          [0.128, 0.05, 0.05, sun],
          [0.14, 0.034, 0.034, copper],
          [0.168, 0.038, 0.038, 0xd48e48],
          [0.178, 0, 0, jCol],
        ],
        8,
      )
      sparkle(u - 0.054, jy + 0.054, jz + 0.094, 0.024, white)
    }
    // Upper mid shelf (y = 1.59): slender glowing pastel-water teardrop specimen vials.
    {
      const vy = 1.67,
        vz = -0.09,
        vCol = jarHues[(j + 2) % 4]
      spin(
        u,
        vy,
        vz,
        [
          [-0.07, 0, 0, shade(vCol, 0.75)],
          [-0.052, 0.052, 0.052, vCol],
          [0.015, 0.044, 0.044, mist],
          [0.065, 0.02, 0.02, gold],
          [0.09, 0.026, 0.026, copper],
          [0.102, 0, 0, sun],
        ],
        7,
      )
      seeThrough(() => bead(u, vy - 0.01, vz, 0.06, 0.068, 0.06, 0xc4f6ff, white, 7))
      sparkle(u - 0.032, vy + 0.012, vz + 0.055, 0.018, white)
    }
    // Lower shelf (y = 0.219): matching stoppered pastel storm flasks below the first ledge.
    const v = 0.219
    spin(u, v, -0.083, [[-0.068, 0, 0, shade(jarHues[j], 0.7)], [-0.03, 0.068, 0.068, jarHues[j]], [-0.005, 0, 0, mist]], 8)
    seeThrough(() => bead(u, v, -0.083, 0.084, 0.089, 0.084, 0xa2dfff, mist, 8))
    for (let i = -1; i <= 1; i++) bead(u + 0.038 * i, v + 0.012 * (i === 0), -0.073, 0.032, 0.029, 0.027, hue, white, 5)
    for (const s of sides) bead(u + 0.021 * s, v + 0.008, -0.048, 0.005, 0.007, 0.005, ink)
    spin(
      u,
      v,
      -0.083,
      [[0.063, 0.035, 0.035, blue], [0.079, 0.042, 0.042, hue], [0.093, 0.026, 0.026, copper], [0.113, 0.032, 0.032, sun]],
      7,
    )
    // Top shelf (y = 1.956): scalloped blister cards with brass peg hook, miniature umbrella & drop charm.
    box(u, 1.956, -0.14, 0.208, 0.188, 0.031, 0x502045, 0x9c2458)
    box(u, 1.956, -0.122, 0.192, 0.172, 0.008, copper, gold)
    box(u, 1.956, -0.117, 0.176, 0.156, 0.008, plum, berry)
    shell(u, 2.028, -0.114, 0.048, hue)
    bead(u, 2.075, -0.12, 0.015, 0.015, 0.018, gold, sun, 6)
    spin(u, 1.95, -0.075, [[0.011, 0.088, 0.046, hue], [0.048, 0.063, 0.034, hue], [0.069, 0, 0, sun]], 7)
    pipe([[u, 1.988, -0.056], [u, 1.908, -0.056], [u + 0.018, 1.902, -0.056], [u + 0.027, 1.919, -0.056]], 0.006, brass, 4)
    drop(u - 0.043, 1.911, -0.063, 0.016, hue)
  }
  useFrame((x, y, z) => [x, y, z])
  // Counter end, north lip of the hull tray. Nothing extends onto the aisle.
  box(-0.855, 0.992, 2.509, 0.023, 0.144, 1.52, 0x45345c, 0x219589)
  box(-0.859, 1.082, 2.529, 0.057, 0.026, 1.55, copper, sun)
  box(-0.848, 0.82, 2.509, 0.028, 0.18, 1.48, plum, 0x5a2878)
  for (let i = 0; i < 15; i++) {
    const z = 1.803 + i * 0.092
    face([[-0.847, 1.043, z], [-0.847, 1.043, z + 0.083], [-0.837, 0.954, z + 0.041]], [cream, 0x93ffe1, 0x137d92])
    box(-0.871, 1.096, z, 0.028, 0.003, 0.059, ink)
    if (i % 3 === 1)
      face(
        [[-0.832, 0.82, z], [-0.832, 0.865, z + 0.042], [-0.832, 0.82, z + 0.084], [-0.832, 0.775, z + 0.042]],
        [gold, 0x9c64ff, pink, 0x58e8ff],
      )
  }
  for (let i = 0; i < 6; i++) {
    const z = 1.911 + 0.013 * sin(3 * i)
    spin(
      -1.047,
      1 + i * 0.031,
      z,
      [
        [0, 0.083, 0.083, copper],
        [0.018, 0.082, 0.082, i % 2 ? pink : gold],
        [0.027, 0.085, 0.085, sun],
        [0.03, 0, 0, i % 2 ? 0xffa8d4 : cream],
      ],
      10,
    )
  }
  pipe([[-1.02, 1.057, 2.229], [-1.193, 1.038, 2.498]], 0.022, brass)
  bead(-1.016, 1.08, 2.199, 0.109, 0.088, 0.095, copper, cream, 8)
  disc(-1.016, 1.138, 2.199, 0.076, 0.071, 0xee55b4, 0xffa6e8, 8)
  sparkle(-1.022, 1.148, 2.212, 0.028, white)

  // Sunlit weathered deck planks with crisp golden/sky-blue sunlight bands, cool cerulean shadow dapples,
  // warm gold bounce pools & scalloped bunting-shadow silhouettes. Everything stays flush & walkable.
  const deckBase = [0x2e7f8c, 0x358892, 0x2c7a88, 0x388e95, 0x31838e]
  function deckCol(x, z, j) {
    const c = colour(deckBase[j % 5]).clone()
    // Subtle weathered wood-grain modulation along plank length.
    const grain = 0.95 + 0.07 * sin(x * 2.7 + j * 1.9)
    c.multiplyScalar(grain)
    // Diagonal sunlit sky-blue & warm golden sunlight bands sweeping from upper-left across the open deck.
    const sunBeam = Math.exp(-(((x + 0.28 - (z - 1.25) * 0.46) / 1.68) ** 2)) * Math.min(1, Math.max(0, (z - 0.05) / 0.72))
    const stripe = 0.5 + 0.5 * sin((x * 0.78 + z * 0.66) * 3.4)
    c.lerp(colour(0x64d6ea), sunBeam * (0.32 + 0.24 * stripe))
    c.lerp(colour(0xf0e08e), sunBeam * sunBeam * (0.28 + 0.22 * (1 - stripe)))
    // Cool cerulean shadow dapples cast by the right prize shelves, foreground left counter, and flanking games.
    const rightSh = Math.min(1, Math.max(0, (x - 1.28) / 1.15)) * Math.min(1, Math.max(0, (z - 0.25) / 0.7))
    const leftSh = Math.min(1, Math.max(0, (-0.58 - x) / 0.95)) * Math.min(1, Math.max(0, (z - 1.15) / 0.75))
    const backSh = Math.exp(-(((z + 0.15) / 0.48) ** 2)) * (Math.abs(x) > 0.75 ? 0.72 : 0.45)
    c.lerp(colour(0x194b7a), Math.min(0.78, rightSh * 0.62 + leftSh * 0.56 + backSh * 0.48))
    // Warm gold bounce pools in front of the Sniffle brass plinth, along the brass drain & under the yellow umbrella.
    const caseGold = Math.exp(-((x / 0.92) ** 2 + ((z - 0.52) / 0.44) ** 2))
    const drainGold = Math.exp(-(((z - 0.865) / 0.26) ** 2)) * Math.exp(-(((x - 0.05) / 1.75) ** 2))
    const umbGold = Math.exp(-(((x - 1.58) / 0.68) ** 2 + ((z - 0.36) / 0.48) ** 2))
    c.lerp(colour(0xe8c468), Math.min(0.55, caseGold * 0.38 + drainGold * 0.24 + umbGold * 0.3))
    return c
  }
  for (let j = 0; j < 22; j++) {
    const z = -0.29 + j * 0.25,
      y = 0.002
    const left = -3.58,
      right = 2.723,
      segs = 28,
      dx = (right - left) / segs
    for (let s = 0; s < segs; s++) {
      const x0 = left + s * dx,
        x1 = x0 + dx
      face(
        [[x0, y, z], [x1, y, z], [x1, y, z + 0.246], [x0, y, z + 0.246]],
        [deckCol(x0, z, j), deckCol(x1, z, j), deckCol(x1, z + 0.246, j), deckCol(x0, z + 0.246, j)],
      )
    }
    box(-0.42, 0.003, z + 0.247, 6.316, 0.002, 0.004, 0x214a5e)
    for (let k = 0; k < 3; k++) {
      const x = -3.1 + 2.189 * k + 0.42 * (j % 4)
      box(x, 0.004, z + 0.124, 0.005, 0.002, 0.241, 0x255264)
      disc(x + 0.039, 0.005, z + 0.039, 0.009, 0.009, copper, sun, 5)
    }
  }
  // Crisp scalloped bunting-shadow silhouettes & warm golden/sky-blue sunlight dapple ribbons on the deck.
  dapple(() => {
    const sy = 0.0055
    // Two sweeping catenary rows of triangular bunting-pennant shadows across the sunlit foreground planks.
    for (const [x0, z0, x1, z1, sag, n] of [[-1.68, 1.16, 0.68, 1.72, 0.2, 8], [0.68, 1.68, 2.38, 1.38, 0.16, 6]]) {
      for (let i = 0; i < n; i++) {
        const t0 = i / n,
          t1 = (i + 0.86) / n,
          tm = (t0 + t1) / 2
        const px0 = x0 + (x1 - x0) * t0,
          pz0 = z0 + (z1 - z0) * t0 + sag * sin(t0 * pi)
        const px1 = x0 + (x1 - x0) * t1,
          pz1 = z0 + (z1 - z0) * t1 + sag * sin(t1 * pi)
        const tipX = x0 + (x1 - x0) * tm + 0.1,
          tipZ = z0 + (z1 - z0) * tm + sag * sin(tm * pi) + 0.31
        face([[px0, sy, pz0], [px1, sy, pz1], [tipX, sy, tipZ]], [0x153a76, 0x1d4b8c, 0x22569a])
      }
    }
    // Warm sunlit golden & sky-blue light bands catching the planks between shadow swags.
    for (const [x0, z0, w, d, c0, c1] of [
      [-1.35, 1.02, 1.15, 0.22, 0xffe88c, 0xfff6c8],
      [-0.15, 1.18, 1.35, 0.26, 0x92f4ff, 0xffe99c],
      [-0.85, 1.88, 1.45, 0.28, 0xffe68a, 0x8ef2ff],
      [0.65, 1.98, 1.12, 0.22, 0x7eeeff, 0xe4fbff],
    ]) {
      face(
        [
          [x0, sy + 0.0006, z0],
          [x0 + w, sy + 0.0006, z0 + 0.18],
          [x0 + w + 0.22, sy + 0.0006, z0 + d + 0.18],
          [x0 + 0.22, sy + 0.0006, z0 + d],
        ],
        [c0, c1, c1, c0],
      )
    }
  })
  for (const [x, z, w, d] of [
    [0, 0.105, 1.119, 0.41],
    [-1.04, 0.14, 0.36, 0.35],
    [1.741, -0.008, 0.931, 0.331],
    [-2.7, 0.17, 1.22, 0.421],
  ]) {
    disc(x, 0.006, z, w, d, 0x161938, 0x2e5f71, 16)
  }
  // Flush brass drainage channel with sunlit gold lip bevels & dark slate drain slots.
  box(0.127, 0.005, 0.865, 4.714, 0.006, 0.095, copper, gold)
  for (const dz of [-0.044, 0.044]) box(0.127, 0.0085, 0.865 + dz, 4.714, 0.003, 0.009, gold, sun)
  for (let j = 0; j < 77; j++) box(-2.15 + 0.06 * j, 0.009, 0.865, 0.033, 0.003, 0.059, 0x203148)
  // Iridescent pastel wet puddles near the cabinet feet and Puddlepuff water table.
  for (const [x, z, r] of [
    [-1.404, 0.594, 0.205],
    [-0.78, 0.47, 0.092],
    [0.82, 0.49, 0.088],
    [1.123, 0.563, 0.125],
    [1.356, 0.68, 0.208],
    [2.016, 0.503, 0.175],
    [0.827, 1.12, 0.075],
  ]) {
    disc(x, 0.0115, z, r, r * 0.69, 0xf498df, 0x64d6f4, 10)
    disc(x - 0.012, 0.0125, z, r * 0.78, r * 0.54, 0x7be6f0, 0xb296f6, 10)
    disc(x + 0.014, 0.0132, z, r * 0.48, r * 0.33, 0xffcce8, 0x94f6ff, 8)
    disc(x - r * 0.52, 0.014, z, r * 0.21, r * 0.09, white, mist, 6)
  }

  // Enriched world behind & flanking the vitrine (flush against the west lagoon cutaway at z = -0.286..-0.268,
  // split cleanly left & right of the vitrine so nothing ever intersects the cabinet or foreground games).
  for (const [x0, x1] of [[-4.55, -0.79], [0.79, 2.68]]) {
    const w = x1 - x0,
      xm = (x0 + x1) / 2
    // Sunlit seaside boardwalk railing with turned gilded brass newel post finials.
    box(xm, 1.165, -0.275, w, 0.042, 0.024, 0xd9743a, 0xffbe68)
    box(xm, 1.186, -0.274, w, 0.01, 0.028, gold, sun)
    box(xm, 0.97, -0.276, w, 0.026, 0.02, 0xb85a30, 0xe69254)
    const posts = Math.max(2, Math.round(w / 0.32))
    for (let i = 0; i <= posts; i++) {
      const px = x0 + (w * i) / posts
      const newel = i === 0 || i === posts || i % 3 === 0
      box(px, 1.02, -0.276, newel ? 0.046 : 0.024, 0.31, newel ? 0.024 : 0.016, newel ? 0xb3562e : 0x9e4b2c, newel ? 0xe88e4e : 0xd47642)
      if (newel) {
        spin(px, 1.19, -0.274, [[0, 0.032, 0.022, copper], [0.02, 0.038, 0.026, gold], [0.058, 0.028, 0.02, sun], [0.095, 0, 0, white]], 6)
        sparkle(px - 0.012, 1.25, -0.254, 0.018, white)
      }
    }
    // Shimmering distant sunlit lagoon water ripples & horizon glow band.
    for (let r = 0; r < 11; r++) {
      const t = r / 10,
        ry = 0.92 + t * 0.71,
        thick = 0.012 + (1 - t) * 0.014
      const nSeg = 5 + Math.floor(t * 4)
      for (let k = 0; k < nSeg; k++) {
        const sx = x0 + ((k + 0.25 + 0.35 * sin(r * 3.1 + k * 5.3)) * w) / nSeg
        const sw = (0.16 + 0.26 * (1 - t)) * (0.7 + 0.3 * cos(r + k * 2))
        if (sx - sw * 0.5 > x0 && sx + sw * 0.5 < x1) {
          face(
            [
              [sx - sw * 0.5, ry, -0.286],
              [sx + sw * 0.5, ry, -0.286],
              [sx + sw * 0.46, ry + thick, -0.286],
              [sx - sw * 0.46, ry + thick, -0.286],
            ],
            r % 3 === 0
              ? [0x9cf8ff, white, mist, 0x7cecf6]
              : r % 3 === 1
                ? [0xffe8a6, 0xb6fbff, 0x7de8f5, 0x58d8e8]
                : [0x48d2e6, 0x94f4ff, 0xc8ffff, 0x58dce8],
          )
        }
      }
    }
    // Distant sunlit timber walking pier & repeating pier pilings dipping into the lagoon.
    box(xm, 1.648, -0.266, w, 0.036, 0.024, 0xbc6d40, 0xffc978)
    box(xm, 1.666, -0.264, w, 0.008, 0.026, 0xffe4a0, sun)
    const pilings = Math.max(3, Math.round(w / 0.38))
    for (let i = 0; i <= pilings; i++) {
      const px = x0 + (w * i) / pilings
      box(px, 1.56, -0.27, 0.022, 0.16, 0.014, 0x763b2a, 0xa85a38)
      face(
        [[px - 0.04, 1.46, -0.284], [px + 0.04, 1.46, -0.284], [px + 0.025, 1.49, -0.284], [px - 0.025, 1.49, -0.284]],
        [0x156f88, 0x1d89a2, 0x34b4c6, 0x1d89a2],
      )
    }
  }
  // Broken hot-pink & rose-coral vertical pavilion reflections shimmering on the lagoon water,
  // plus crisp pavilion finial highlights & scalloped cream eave pearls across the distant shoreline.
  for (const [cx, r] of [[-4.2, 0.46], [-2.0, 0.32], [-1.3, 0.24], [1.48, 0.6]]) {
    for (let k = 0; k < 6; k++) {
      const ry = 1.08 + k * 0.088,
        rw = r * (1.35 - k * 0.1) * (0.75 + 0.25 * cos(k * 2.1))
      if (cx + rw < -0.79 || cx - rw > 0.79) {
        face(
          [[cx - rw, ry, -0.285], [cx + rw, ry, -0.285], [cx + rw * 0.9, ry + 0.032, -0.285], [cx - rw * 0.9, ry + 0.032, -0.285]],
          k % 2 ? [0xff84b8, 0xffb4d8, 0xff96c6, 0xff74ac] : [0xff5c9c, 0xff9cc6, 0xffc4e0, 0xff6ea8],
        )
      }
    }
    // Golden finial & sunlit dome crest highlight on each distant pink-domed pavilion.
    spin(cx, 1.67 + r * 1.4, -0.19, [[0, 0.032, 0.024, gold], [0.045, 0.046, 0.032, sun], [0.11, 0, 0, white]], 6)
    for (let e = -3; e <= 3; e++) bead(cx + e * r * 0.28, 1.67 + r * 0.8, -0.185, 0.024, 0.022, 0.02, cream, white, 5)
  }
  // Sunlit emerald-lemon palm-frond highlights & soft diagonal upper-left morning sunbeams.
  for (const [px, py, dir, sc] of [[-4.42, 2.78, 1, 0.62], [-1.12, 2.92, -1, 0.48], [2.18, 2.52, -1, 0.46]]) {
    for (let f = 0; f < 5; f++) {
      const a = (-0.55 + f * 0.34) * dir
      const tip = [px + sin(a) * sc, py + cos(a) * sc * 0.65 - 0.18 * sc, -0.185]
      face([[px, py, -0.195], [px + sin(a) * 0.45 * sc, py + cos(a) * 0.45 * sc + 0.06, -0.185], tip], [0x46b856, 0xb8f042, 0xfff078])
    }
  }
  dapple(() => {
    for (const [x0, x1, x2, x3] of [[-4.55, -4.08, -2.45, -3.02], [-3.68, -3.3, -1.65, -2.12], [-2.82, -2.52, -1.05, -1.44]]) {
      face([[x0, 3.55, -0.258], [x1, 3.55, -0.258], [x2, 1.68, -0.258], [x3, 1.68, -0.258]], [0xffebb2, 0xfff6d2, 0x8ae8f8, 0xb8f4ff])
    }
  })

  // Festive overhead seaside bunting pennants: two main swags with punched cream drop emblems,
  // glowing teardrop festoon bulbs with warm amber halos, plus subtle upper-corner background swags.
  for (const s of sides) {
    const line = Array.from({length: 21}, (_, i) => {
      const t = i / 20
      return [s * (0.255 + 3.35 * t), 3.41 - 0.642 * sin(t * pi) + 0.11 * t, 0.168 - 0.341 * t]
    })
    pipe(line, 0.015, brass)
    for (const p of [line[0], line[20]]) pipe([p, [p[0], 4.66, p[2]]], 0.008, copper, 4)
    for (let i = 1; i < 20; i += 2) {
      const p = line[i],
        q = line[i + 1],
        x = (p[0] + q[0]) / 2,
        y = (p[1] + q[1]) / 2,
        z = p[2]
      const pal = [0xff5274, 0xffdc34, 0x2e64e6, 0xff63b5, 0x2ee0f4]
      const hue = pal[((i - 1) / 2) % pal.length]
      face([p, q, [x + 0.012, y - 0.305, z + 0.028]], [sun, hue, shade(hue, 0.86)])
      face([p, q, [x, y - 0.045, z + 0.012]], [cream, sun, gold])
      face([[x - 0.042, y - 0.082, z + 0.026], [x + 0.042, y - 0.082, z + 0.026], [x, y - 0.162, z + 0.031]], cream)
      if (i % 4 === 1) {
        const [u, v, d] = q
        pipe([q, [u, v - 0.132, d]], 0.009, brass)
        bead(u, v - 0.132, d, 0.016, 0.016, 0.016, gold, sun, 6)
        drop(u, v - 0.174, d, 0.034, 0xffd248, white)
        dapple(() => bead(u, v - 0.176, d, 0.068, 0.078, 0.052, 0xffe47a, sun, 7))
      }
    }
    // Subtle upper-corner secondary seaside swag framing the sky window cleanly outside the shell crest.
    const backLine = Array.from({length: 11}, (_, i) => {
      const t = i / 10
      return [s * (1.85 + 2.35 * t), 3.52 - 0.28 * sin(t * pi), -0.16]
    })
    pipe(backLine, 0.01, brass)
    for (let i = 1; i < 10; i += 2) {
      const p = backLine[i],
        q = backLine[i + 1],
        x = (p[0] + q[0]) / 2,
        y = (p[1] + q[1]) / 2
      const hue = [0xffdc34, 0xff5c8a, 0x3474f0, 0x48e6f4][((i - 1) / 2) % 4]
      face([p, q, [x, y - 0.21, -0.14]], [sun, hue, hue])
    }
  }
  mount(paint, 'Sniffle · rising tears and prize counter')
  mount(glass, 'Sniffle · glassware', group, 0.28)
  mount(dapples, 'Sniffle · sunlit dapples and glass sheen', group, 0.34)
  mount(guest, 'Tideworks · umbrella guest', ctx.group('people0'))
}
