// The seven demo tables of the Bolt Crew workshop and the playset on each: Scrap Snap, Twin Claws, Salvage Truck, Mobile
// Mechanic (an alien pod van), Link Kit, Clickle Lab and Bedrock Lift Bridge. Playsets are original shapes.
import {cos, sin} from '../../core/scene-context.mjs'
import {PI, fire, mint, gold, ink, C, TOP, sun, steel, berry, pear, neonPink} from './bolt-crew-kit.mjs'
import {mechanicLidLogo} from './bolt-crew-signs.mjs'

// ---- demo table ---------------------------------------------------------------------------------------------------------
// Common socket geometry at three sizes from the dump chute to the ceiling.
export function coupler(F, x, y, z, r) {
  const {face, box, cyl} = F
  const v = i => [x + cos((i * PI) / 6) * r * (i % 2 ? 1 : 0.61), y + sin((i * PI) / 6) * r * (i % 2 ? 1 : 0.61), z]
  for (let i = 0; i < 12; i++) {
    for (const side of [-1, 1])
      face([v(i), v(i + 1), [x, y, z + side * r * 0.54]], [i % 2 ? '#fa9dff' : '#6812a5', i % 2 ? '#8c1ecc' : '#ffadff', '#d22dfc'])
    if (i % 4 === 3)
      box(x + r * 0.84 * cos((i * PI) / 6), y + r * 0.84 * sin((i * PI) / 6), z, 0.42 * r, 0.29 * r, 0.48 * r, fire, 0, 0, (i * PI) / 6)
  }
  cyl(x, y, z, r * 0.41, r * 0.91, 'z', '#4150ea')
  cyl(x, y, z, r * 0.31, r * 1.04, 'z', mint, true)
}

export function sprue(F, x, y, z, r, col, flat = false) {
  const {box} = F
  const part = (u, v, w, h, d, c) =>
    flat ? box(x + u * r, y, z + v * r, w * r, d * r, h * r, c) : box(x + u * r, y + v * r, z, w * r, h * r, d * r, c)
  for (const i of [-1, 0, 1]) {
    part(i, 0, 0.073, 1.51, 0.072, col)
    part(0, i * 0.75, 2.04, 0.069, 0.072, col)
  }
  for (const u of [-0.51, 0.51])
    for (const v of [-0.37, 0.37]) {
      part(u, v * 0.5, 0.071, 0.38, 0.075, col)
      if (u + v < 0.8) {
        part(u, v, 0.32, 0.29, 0.21, col)
        part(u, v, 0.46, 0.11, 0.23, gold)
      }
    }
}

export function eye(F, x, y, z, r, col) {
  F.ball(x, y, z, r, r * 0.92, r * 0.86, col)
  F.cyl(x, y, z + r * 0.6, r * 0.8, r * 0.55, 'z', ink)
  F.cyl(x, y, z + r * 0.88, r * 0.54, r * 0.12, 'z', mint, true)
  F.ball(x - r * 0.19, y + r * 0.2, z + r * 0.97, r * 0.19, r * 0.22, r * 0.08, '#ffffff', true, 'seed')
}

export function table(F, accent, i) {
  const {box, face, cyl, ball, beam, put, shadow} = F
  box(0, -0.035, 0, 1.04, 0.07, 1, C.navy)
  box(0, -0.067, 0, 1.034, 0.016, 0.994, gold)
  box(0, -0.096, 0.46, 1.04, 0.058, 0.078, C.bd)
  box(0, -0.126, 0.469, 0.861, 0.018, 0.028, '#22fee9', 0, 0, 0, true)
  face(
    [[-0.44, -0.138, 0.48], [0.44, -0.138, 0.48], [0.46, -0.24, 0.47], [-0.46, -0.24, 0.47]],
    ['#22fee9', '#22fee9', '#082438', '#082438'],
    'glow',
  )
  box(0, 0.004, 0, 0.993, 0.008, 0.946, '#ac98be')
  // Front-facing drawer ribs and a brass lip distinguish the seven workstations.
  for (const d of [-1, 1]) {
    box(0.49 * d, -0.372, 0.46, 0.053, 0.62, 0.077, C.navy)
    box(0.49 * d, -0.373, 0.501, 0.022, 0.59, 0.012, accent)
    box(0.49 * d, -0.68, 0.46, 0.074, 0.046, 0.085, gold)
  }
  box(0, -0.542, 0.433, 0.94, 0.042, 0.05, C.navy)
  box(0, -0.537, 0.46, 0.89, 0.014, 0.012, gold)
  face(
    [[-0.39, -0.565, 0.44], [0.39, -0.565, 0.44], [0.43, -0.77, 0.5], [-0.43, -0.77, 0.5]],
    ['#ffc056', '#ffc056', '#21152b', '#21152b'],
    'glow',
  )
  shadow(0, 0.0086, 0.04, i === 4 ? 0.34 : 0.44, 0.215, '#ae94ab')
  shadow(0, 0.0088, 0.04, i === 4 ? 0.27 : 0.39, 0.17, '#796987')
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      box(sx * 0.47, -TOP / 2 - 0.03, sz * 0.44, 0.064, TOP - 0.06, 0.072, C.bl)
      box(sx * 0.47, -0.72, sz * 0.44, 0.08, 0.104, 0.09, C.navy)
      if (sz > 0) {
        box(sx * 0.47, -0.093, 0.492, 0.04, 0.04, 0.017, sun, 0, 0, 0.785, true)
        box(sx * 0.47, -0.035, 0.498, 0.05, 0.046, 0.012, gold)
      }
    }
  box(0, -0.55, 0, 0.94, 0.03, 0.834, '#74647c')
  box(0, -0.651, -0.28, 0.82, 0.198, 0.27, '#422747')
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 0.279
    box(x, -0.455, 0.15, 0.26, 0.158, 0.42, [accent, '#cb6541', '#4b4289'][j])
    box(x, -0.377, 0.15, 0.224, 0.011, 0.387, ink)
    box(x, -0.431, 0.363, 0.094, 0.034, 0.01, gold)
  }
  // Partly opened organizer drawers with recognizable colorful mini-bot parts, kept cleanly within the front legs.
  if (!i) {
    box(0, -0.293, 0.224, 0.745, 0.035, 0.526, C.navy)
    for (let j = -2; j <= 2; j++) box(j * 0.18, -0.257, 0.223, 0.012, 0.104, 0.52, '#9d799a')
    box(0, -0.26, 0.485, 0.744, 0.105, 0.018, '#654661')
    box(0, -0.254, 0.5, 0.364, 0.018, 0.02, gold)
    // Bay 1: riveted silver panels; Bay 2: orange modular snap-torsos; Bay 3: violet mini-star + gears; Bay 4: golden rings & wheels
    for (let k = 0; k < 2; k++) {
      box(-0.27, -0.226, 0.28 + k * 0.115, 0.11, 0.024, 0.09, steel, 0, 0.18 * k, 0)
      for (const d of [-1, 1]) cyl(-0.27 + d * 0.035, -0.212, 0.28 + k * 0.115, 0.01, 0.006, 'y', ink)
      box(-0.09, -0.224, 0.28 + k * 0.115, 0.088, 0.056, 0.078, fire, 0, k * 0.2, 0)
      cyl(-0.09, -0.194, 0.28 + k * 0.115, 0.026, 0.012, 'y', gold)
    }
    coupler(F, 0.09, -0.215, 0.3, 0.052)
    cyl(0.09, -0.228, 0.405, 0.046, 0.042, 'y', gold)
    cyl(0.09, -0.206, 0.405, 0.02, 0.008, 'y', ink)
    for (let k = 0; k < 2; k++) {
      cyl(0.27, -0.228, 0.275 + k * 0.12, 0.054, 0.064, 'y', k ? berry : C.cyan)
      cyl(0.27, -0.194, 0.275 + k * 0.12, 0.024, 0.008, 'y', gold)
    }
  } else if (i === 2) {
    box(0, -0.31, 0.23, 0.52, 0.03, 0.42, C.navy)
    box(0, -0.285, 0.435, 0.52, 0.072, 0.016, '#8a5a3a')
    box(0, -0.285, 0.448, 0.22, 0.016, 0.016, gold)
    for (let j = 0; j < 3; j++) cyl((j - 1) * 0.14, -0.27, 0.3, 0.042, 0.045, 'y', [pear, berry, gold][j])
  }
  // Glowing blue instruction backboard (strictly below the bay sign at ly=0.76)
  box(0, 0.5, -0.486, 1.04, 1, 0.028, C.navy)
  face(
    [[-0.49, 0.01, -0.47], [0.49, 0.01, -0.47], [0.49, 0.635, -0.47], [-0.49, 0.635, -0.47]],
    ['#2f62d4', '#2654be', '#16296b', '#1b327d'],
  )
  face([[-0.49, 0.635, -0.47], [0.49, 0.635, -0.47], [0.49, 0.9, -0.47], [-0.49, 0.9, -0.47]], ['#192a66', '#192a66', '#111a44', '#111a44'])
  // Subtle schematic blue-cyan corner brackets on instruction board
  for (const sx of [-1, 1]) {
    box(sx * 0.445, 0.07, -0.463, 0.06, 0.009, 0.006, C.cyan, 0, 0, 0, true)
    box(sx * 0.47, 0.1, -0.463, 0.009, 0.06, 0.006, C.cyan, 0, 0, 0, true)
    box(sx * 0.445, 0.585, -0.463, 0.06, 0.009, 0.006, C.cyan, 0, 0, 0, true)
  }
  box(0, 0.954, -0.459, 1.04, 0.091, 0.04, accent, 0, 0, 0, true)
  box(0, 0.997, -0.422, 1.045, 0.032, 0.115, C.navy)
  box(0, 0.978, -0.364, 1.01, 0.019, 0.012, sun, 0, 0, 0, true)
  for (const d of [-1, 1]) cyl(d * 0.453, 0.95, -0.434, 0.021, 0.014, 'z', steel)
  for (const y of [0.638, 0.89]) box(0, y, -0.459, 1.015, 0.018, 0.018, gold)
  for (const j of [-1, 1]) {
    box(j * 0.49, 0.32, -0.452, 0.014, 0.61, 0.018, '#ed9963')
    // Receding line of glowing diamond corner lamps on the backboard stanchions
    put('seed', j * 0.488, 0.642, -0.432, 0.024, 0.032, 0.022, sun, 0, 0, 0, true)
    put('glowSeed', j * 0.488, 0.642, -0.432, 0.042, 0.052, 0.038, gold)
  }
  // Warm bench task light tucked cleanly under the gold divider bar (below bay sign)
  box(0, 0.624, -0.434, 0.76, 0.024, 0.044, C.navy)
  box(0, 0.611, -0.43, 0.7, 0.01, 0.024, sun, 0, 0, 0, true)
  face(
    [[-0.38, 0.608, -0.448], [0.38, 0.608, -0.448], [0.46, 0.22, -0.464], [-0.46, 0.22, -0.464]],
    ['#ffd868', '#ffd868', '#281408', '#281408'],
    'glow',
  )
  // Tailored two-step assembly pictograms (step 1 -> bold yellow arrow -> step 2)
  box(0, 0.498, -0.449, 0.132, 0.032, 0.012, gold, 0, 0, 0, true)
  for (const d of [-1, 1]) box(0.064, 0.498 + d * 0.022, -0.448, 0.072, 0.032, 0.015, gold, 0, 0, -d * 0.71, true)
  for (const d of [-1, 1]) {
    const x = d * 0.224,
      y = 0.498
    if (i === 0) {
      if (d < 0) {
        box(x, y, -0.446, 0.116, 0.106, 0.016, steel, 0, 0, 0.09)
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) cyl(x + sx * 0.038, y + sy * 0.034, -0.435, 0.009, 0.008, 'z', ink)
      } else {
        box(x, y, -0.438, 0.102, 0.102, 0.042, steel, 0.22, -0.32, 0.14)
        for (const sx of [-1, 1])
          for (const sy of [-1, 1]) box(x + sx * 0.044, y + sy * 0.044, -0.416, 0.018, 0.018, 0.016, C.cyan, 0, 0, 0, true)
      }
    } else if (i === 1) {
      if (d < 0) coupler(F, x, y, -0.432, 0.078)
      else {
        coupler(F, x, y, -0.434, 0.064)
        for (const s of [-1, 1]) box(x + s * 0.075, y, -0.436, 0.024, 0.095, 0.022, gold, 0, 0, s * 0.28)
      }
    } else if (i === 2) {
      if (d < 0) {
        box(x, y, -0.444, 0.12, 0.064, 0.022, C.lime, 0, 0, -0.22)
        box(x - 0.04, y - 0.032, -0.444, 0.045, 0.042, 0.024, C.ivo)
      } else coupler(F, x, y, -0.432, 0.078)
    } else if (i === 3) {
      if (d < 0) {
        box(x, y, -0.444, 0.115, 0.024, 0.016, steel, 0, 0, 0.62)
        cyl(x + 0.042, y + 0.035, -0.442, 0.028, 0.018, 'z', steel)
      } else {
        cyl(x, y, -0.442, 0.056, 0.018, 'z', C.cyan)
        cyl(x, y, -0.432, 0.024, 0.014, 'z', ink)
      }
    } else if (i === 4) {
      if (d < 0) {
        box(x - 0.025, y, -0.444, 0.095, 0.022, 0.016, C.red, 0, 0, 0.85)
        box(x + 0.028, y, -0.44, 0.095, 0.022, 0.016, steel, 0, 0, -0.65)
      } else {
        box(x, y + 0.012, -0.442, 0.084, 0.054, 0.022, fire)
        for (const s of [-1, 1]) box(x + s * 0.038, y - 0.04, -0.442, 0.018, 0.062, 0.018, C.red, 0, 0, s * 0.2)
      }
    } else if (i === 5) {
      if (d < 0) put('band', x, y, -0.442, 0.056, 0.056, 0.018, C.bl)
      else ball(x, y, -0.436, 0.052, 0.052, 0.024, neonPink, true)
    } else {
      if (d < 0) {
        box(x, y - 0.025, -0.444, 0.105, 0.034, 0.022, '#c4623f')
        box(x, y + 0.015, -0.444, 0.095, 0.032, 0.022, '#e8ddc6')
      } else {
        box(x, y, -0.444, 0.125, 0.022, 0.022, C.ivo, 0, 0, 0.35)
        ball(x - 0.048, y + 0.042, -0.438, 0.024, 0.024, 0.018, pear, true, 'seed')
      }
    }
    box(x - 0.112, 0.556, -0.448, 0.05, 0.05, 0.013, gold, 0, 0, 0.785, true)
    for (let k = 0; k < (d > 0 ? 2 : 1); k++) box(x - 0.112 + (d > 0 ? k * 0.015 - 0.0075 : 0), 0.557, -0.439, 0.008, 0.026, 0.007, ink)
  }
  // Front dark-navy modular parts tray + colorful snap connectors, gears & loose robot limbs
  box(0.135, 0.013, 0.398, 0.605, 0.01, 0.126, C.navy)
  box(0.135, 0.018, 0.461, 0.605, 0.016, 0.01, gold)
  for (let j = 0; j < 5; j++) {
    const x = j * 0.115 - 0.095
    cyl(x, 0.02, 0.398, 0.039, 0.008, 'y', ink)
    if (j === 2 && i % 2 === 0) {
      // tiny spare articulated snap-limb lying in tray
      box(x - 0.018, 0.028, 0.398, 0.052, 0.016, 0.018, [fire, gold, C.cyan, pear][(i + j) % 4], 0, 0.35, 0)
      ball(x + 0.016, 0.03, 0.398, 0.016, 0.016, 0.016, steel)
    } else {
      cyl(x, 0.034, 0.398, 0.029, 0.026, 'y', [gold, accent, steel, fire, mint][(i + j) % 5])
      cyl(x, 0.049, 0.398, 0.014, 0.007, 'y', C.navy)
    }
  }
  // Loose colorful injection sprue with missing piece slot on front-left of each bench
  sprue(F, -0.326, 0.021, 0.381, 0.106, [fire, C.cyan, pear, C.org, C.red, neonPink, gold][i], true)
  return F
}

// ---- 1. Scrap Snap --------------------------------------------------------------------
export function scrapSnap(F) {
  const {box, cyl, ball, beam, sign, put} = F
  box(0, 0.02, 0, 0.74, 0.04, 0.36, C.bl)
  box(0, 0.052, 0, 0.7, 0.025, 0.32, C.bd)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(sx * 0.33, 0.005, sz * 0.15, 0.08, 0.012, 0.07, C.bd)
  for (const x of [-0.24, 0.02, 0.26]) {
    box(x, 0.067, 0.145, 0.13, 0.006, 0.02, C.lime)
    for (const k of [-1, 1]) box(x + 0.07, 0.067, 0.145, 0.04, 0.006, 0.016, C.lime, 0, k * 0.7, 0)
  }
  // crane: yellow articulated arm, cobalt joints, lime magnet on a hook, orange pull-loop
  const px = -0.26
  cyl(px, 0.075, -0.03, 0.058, 0.05, 'y', C.bd)
  cyl(px, 0.1, -0.03, 0.04, 0.02, 'y', C.sil)
  const J0 = [px, 0.13, -0.03],
    J1 = [px + 0.075, 0.29, -0.03],
    J2 = [px - 0.02, 0.39, -0.03]
  beam(J0, J1, 0.026, C.yel)
  beam(J1, J2, 0.022, C.yel)
  for (const J of [J0, J1, J2]) {
    cyl(J[0], J[1], J[2], 0.034, 0.07, 'z', C.bl)
    cyl(J[0], J[1], J[2] + 0.034, 0.012, 0.014, 'z', C.sil)
  }
  beam(J2, [px - 0.055, 0.345, -0.03], 0.016, C.bl)
  beam([px - 0.055, 0.345, -0.03], [px - 0.055, 0.28, -0.03], 0.008, C.lime)
  cyl(px - 0.055, 0.262, -0.03, 0.05, 0.022, 'y', C.lime)
  cyl(px - 0.055, 0.284, -0.03, 0.042, 0.011, 'y', steel)
  cyl(px - 0.055, 0.25, -0.03, 0.042, 0.009, 'y', ink)
  put('band', px - 0.055, 0.221, -0.03, 0.026, 0.029, 0.075, berry)
  for (let i = 0; i < 3; i++)
    for (const d of [-1, 1]) {
      const x = px - 0.055 + d * (0.026 + 0.013 * i),
        y = 0.17 - 0.045 * i,
        z = -0.035 + 0.014 * i
      box(x, y, z, 0.047, 0.05, 0.017, C.chr2, 0.1, 0, d * (0.71 - 0.21 * i))
      box(x, y, z + 0.009, 0.041, 0.043, 0.008, steel, 0.1, 0, d * (0.71 - 0.21 * i))
      cyl(x, y + 0.013, z + 0.015, 0.004, 0.003, 'z', C.brz)
    }
  for (const x of [px, px + 0.075, px - 0.02]) {
    const y = x === px ? 0.13 : x > px ? 0.29 : 0.39
    cyl(x, y, -0.03, 0.037, 0.062, 'z', pear)
    cyl(x, y, 0.012, 0.019, 0.016, 'z', ink)
    cyl(x, y, 0.022, 0.011, 0.01, 'z', steel)
  }
  // loose silver panels on the feed tray
  for (let i = 0; i < 4; i++) {
    box(px + 0.02 + i * 0.075, 0.071, 0.05 + (i % 2) * 0.012, 0.066, 0.012, 0.066, C.sil, 0, i * 0.12, 0)
    box(px + 0.02 + i * 0.075 + 0.028, 0.079, 0.05 + 0.028, 0.018, 0.012, 0.018, C.vio)
  }
  // the clear press with a big yellow palm lever
  const x = 0.075
  box(x, 0.067, 0, 0.3, 0.015, 0.3, C.bd)
  for (const sx of [-1, 1]) {
    box(x + sx * 0.139, 0.339, 0, 0.011, 0.009, 0.28, steel)
    box(x, 0.339, sx * 0.139, 0.284, 0.008, 0.011, mint)
    put('glass', x + sx * 0.142, 0.203, 0, 0.004, 0.277, 0.272, C.glass)
    for (const sz of [-1, 1]) {
      box(x + sx * 0.141, 0.203, sz * 0.139, 0.007, 0.278, 0.008, '#89efff', 0, 0, 0, true)
      cyl(x + sx * 0.108, 0.203, sz * 0.103, 0.009, 0.26, 'y', steel)
      cyl(x + sx * 0.108, 0.102, sz * 0.103, 0.018, 0.047, 'y', gold)
    }
  }
  put('glass', x, 0.339, 0, 0.28, 0.004, 0.28, C.glass)
  put('glass', x, 0.207, -0.14, 0.278, 0.265, 0.006, C.glass)
  box(x, 0.082, 0, 0.266, 0.027, 0.259, gold)
  box(x, 0.242, 0, 0.255, 0.034, 0.243, gold)
  box(x, 0.224, 0, 0.158, 0.016, 0.15, ink)
  cyl(x, 0.31, 0, 0.03, 0.109, 'y', C.chr)
  for (let i = 0; i < 6; i++) cyl(x, 0.266 + i * 0.015, 0, 0.034, 0.008, 'y', steel)
  cyl(x, 0.377, 0, 0.054, 0.056, 'y', gold)
  box(x, 0.422, 0, 0.188, 0.038, 0.143, gold, 0, 0, -0.071)
  box(x, 0.442, 0, 0.132, 0.009, 0.09, sun, 0, 0, -0.071)
  cyl(0.245, 0.238, 0.012, 0.039, 0.079, 'x', ink)
  beam([0.278, 0.238, 0.012], [0.314, 0.373, 0.082], 0.019, gold)
  cyl(0.314, 0.373, 0.124, 0.022, 0.109, 'z', gold)
  cyl(0.314, 0.373, 0.181, 0.015, 0.006, 'z', fire)
  for (let i = 0; i < 3; i++) {
    cyl(-0.032 + i * 0.091, 0.043, -0.186, 0.041, 0.026, 'z', C.navy2)
    cyl(-0.032 + i * 0.091, 0.043, -0.201, 0.029, 0.007, 'z', steel)
  }
  // Chunky caterpillar tracked roller base along the viewer-facing press edge
  box(x, 0.044, 0.166, 0.274, 0.054, 0.048, C.bl)
  box(x, 0.044, 0.186, 0.246, 0.04, 0.02, ink)
  for (let i = 0; i < 3; i++) {
    const rx = x + (i - 1) * 0.082
    cyl(rx, 0.044, 0.198, 0.024, 0.014, 'z', gold)
    cyl(rx, 0.044, 0.206, 0.011, 0.008, 'z', ink)
  }
  // half folded cube of panels inside the press + glowing cyan interior core seam
  box(x - 0.02, 0.14, 0, 0.09, 0.012, 0.09, C.sil, 0.5, 0.3, 0.6)
  box(x + 0.04, 0.16, 0.01, 0.09, 0.012, 0.09, C.sil, 0.2, 0.5, -0.7)
  box(x, 0.1, 0, 0.09, 0.012, 0.09, C.sil, 0, 0.2, 0)
  box(x + 0.03, 0.2, -0.02, 0.03, 0.012, 0.03, C.org)
  put('glowSeed', x, 0.15, 0, 0.055, 0.055, 0.055, C.cyan)
  // dark pallet and the finished glowing-cornered silver cube
  const qx = 0.285
  box(qx, 0.0775, 0, 0.17, 0.012, 0.17, C.blk)
  for (const dz of [-0.06, 0, 0.06]) box(qx, 0.07, dz, 0.17, 0.014, 0.03, C.chr2)
  box(qx, 0.13, 0, 0.1, 0.1, 0.1, C.sil)
  for (const d of [-1, 1]) {
    box(qx, 0.13, d * 0.051, 0.097, 0.003, 0.002, '#6b597c')
    box(qx, 0.13, d * 0.051, 0.003, 0.097, 0.002, '#6b597c')
    box(qx + d * 0.058, 0.071, 0, 0.02, 0.024, 0.155, gold)
  }
  // Expressive one-eyed tangerine riveter leans onto the pallet, boots planted behind the lip.
  eye(F, 0.288, 0.227, 0.182, 0.057, fire)
  for (const d of [-1, 1]) {
    cyl(0.288 + d * 0.056, 0.227, 0.182, 0.018, 0.018, 'x', gold)
    cyl(0.288 + d * 0.066, 0.227, 0.182, 0.01, 0.01, 'x', C.ivo)
  }
  cyl(0.288, 0.279, 0.182, 0.018, 0.014, 'y', C.ivo)
  box(0.289, 0.147, 0.201, 0.079, 0.075, 0.064, fire, 0.29)
  box(0.289, 0.149, 0.235, 0.046, 0.042, 0.012, C.ivo, 0.29)
  cyl(0.289, 0.149, 0.242, 0.014, 0.008, 'z', gold)
  for (const d of [-1, 1]) {
    beam([0.288 + d * 0.03, 0.154, 0.199], [0.289 + d * 0.051, 0.122, 0.126], 0.016, ink)
    ball(0.289 + d * 0.051, 0.122, 0.126, 0.019, 0.019, 0.019, gold)
    beam([0.289 + d * 0.051, 0.122, 0.126], [qx + d * 0.034, 0.137, 0.054], 0.013, fire)
    ball(qx + d * 0.034, 0.137, 0.063, 0.019, 0.019, 0.023, ink)
    beam([0.288 + d * 0.021, 0.113, 0.215], [0.292 + d * 0.038, 0.039, 0.248 + d * 0.019], 0.018, ink)
    for (const k of [-1, 1]) box(0.292 + d * 0.038 + k * 0.013, 0.027, 0.238 + d * 0.019, 0.023, 0.049, 0.064, fire)
  }
  F.shadow(0.29, 0.001, 0.234, 0.093, 0.074)

  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    box(qx + sx * 0.046, 0.178, sz * 0.046, 0.019, 0.019, 0.019, berry, 0, 0, 0, true)
    put('glowSeed', qx + sx * 0.046, 0.178, sz * 0.046, 0.024, 0.024, 0.024, neonPink)
  }
  for (const sx of [-1, 1]) box(qx + sx * 0.014, 0.2, 0, 0.006, 0.034, 0.006, C.org)
  box(qx, 0.22, 0, 0.034, 0.006, 0.006, C.org)
  box(qx, 0.184, 0, 0.034, 0.006, 0.006, C.org)
  // maker badge on the front lip
  box(0, 0.03, 0.188, 0.3, 0.06, 0.02, C.navy)
  sign('Bolt Crew', 0, 0.038, 0.2, 0.28, 0.05, C.navy, C.yel)
  box(0, 0.005, 0.19, 0.17, 0.032, 0.012, C.yel)
  sign('Scrap Snap', 0, 0.006, 0.197, 0.15, 0.026, C.yel, C.navy)
}

// ---- 2. Twin Claws -------------------------
export function twinClaws(F) {
  const {box, cyl, ball, beam, sign, put} = F
  // yellow six wheel truck, glass cab to the left
  box(0, 0.07, 0, 0.62, 0.06, 0.22, C.yel)
  box(-0.19, 0.13, 0, 0.2, 0.12, 0.215, C.yel)
  box(-0.29, 0.1, 0, 0.06, 0.07, 0.2, C.yel, 0, 0, 0)
  put('saw', -0.325, 0.085, 0, 0.07, 0.045, 0.2, C.chr2)
  box(-0.2, 0.165, 0, 0.13, 0.05, 0.215, '#2f5f85')
  box(-0.31, 0.1, 0.0, 0.02, 0.04, 0.205, C.chr)
  box(0.14, 0.105, 0, 0.32, 0.05, 0.22, C.yel)
  box(0.14, 0.12, 0.0, 0.3, 0.025, 0.24, C.chr2)
  for (const sz of [-1, 1]) box(-0.315, 0.11, sz * 0.07, 0.012, 0.018, 0.04, C.org, 0, 0, 0, true)
  box(-0.04, 0.095, 0.112, 0.12, 0.07, 0.006, C.sil) // the silver name plate
  sign('Twin Claws', -0.04, 0.095, 0.117, 0.11, 0.04, C.sil, C.chr)
  sign('Bolt Crew', -0.22, 0.13, 0.112, 0.1, 0.03, C.navy, C.yel)
  cyl(0.11, 0.15, 0, 0.05, 0.035, 'y', C.org)
  beam([0.15, 0.19, 0], [-0.1, 0.205, 0], 0.02, C.org)
  box(-0.1, 0.205, 0, 0.05, 0.04, 0.05, C.org)
  cyl(0.16, 0.19, 0, 0.03, 0.07, 'z', C.org)
  for (const lx of [-0.2, 0.08, 0.2])
    for (const lz of [-0.12, 0.12]) {
      cyl(lx, 0.055, lz, 0.055, 0.045, 'z', C.blk)
      cyl(lx, 0.055, lz + Math.sign(lz) * 0.024, 0.03, 0.01, 'z', C.yel)
    }
  // two articulated arms and grey claw housings with paired copper pincers
  for (const s of [-1, 1]) {
    const S = [s * 0.28, 0.14, 0],
      E = [s * 0.245, 0.47, 0],
      W = [s * 0.125, 0.545, 0]
    beam(S, E, 0.024, C.yel)
    beam(E, W, 0.022, C.yel)
    for (const [J, r] of [[S, 0.034], [E, 0.034], [W, 0.03]]) {
      cyl(J[0], J[1], J[2], r, 0.055, 'z', C.sild)
      cyl(J[0], J[1], J[2] + 0.03, 0.016, 0.012, 'z', C.sil)
    }
    box(s * 0.1, 0.52, 0, 0.06, 0.065, 0.05, C.sild, 0, 0, s * 0.6)
    beam([s * 0.1, 0.52, 0], [s * 0.065, 0.465, 0], 0.014, C.org)
    box(s * 0.062, 0.455, 0, 0.03, 0.045, 0.03, C.org, 0, 0, s * 0.4)
    box(s * 0.07, 0.54, 0, 0.034, 0.02, 0.03, C.yel)
    // lower opposing pincer jaw for crisp claw silhouette gripping the star core
    beam([s * 0.1, 0.49, 0], [s * 0.064, 0.432, 0], 0.012, gold)
  }
  // reworked grip object: a violet star coupler with a glowing cyan core, three orange lugs & beam reception spark
  const gx = 0,
    gy = 0.455
  coupler(F, gx, gy, 0, 0.077)
  put('glowSeed', gx, gy, 0.01, 0.095, 0.095, 0.06, mint)
  put('glowSeed', gx, gy, 0.02, 0.068, 0.068, 0.045, neonPink)
  // Eager cyan goggled mini-bot pilot cheering from the rotating orange turret
  cyl(0.041, 0.162, 0.045, 0.088, 0.062, 'y', fire)
  cyl(0.041, 0.194, 0.045, 0.074, 0.014, 'y', gold)
  eye(F, 0.023, 0.254, 0.011, 0.076, C.cyan)
  for (const d of [-1, 1]) {
    const x = 0.023 + d * 0.057
    cyl(0.023 + d * 0.068, 0.254, 0.011, 0.022, 0.02, 'x', gold)
    beam([x, 0.2, 0.04], [x + d * 0.047, 0.278, 0.072], 0.013, C.teal)
    ball(x + d * 0.047, 0.278, 0.072, 0.022, 0.022, 0.022, gold)
    cyl(d * 0.245, 0.47, 0.038, 0.021, 0.019, 'z', ink)
    cyl(d * 0.245, 0.47, 0.049, 0.011, 0.009, 'z', gold)
    beam([d * 0.25, 0.159, 0.031], [d * 0.217, 0.428, 0.031], 0.007, steel)
    for (const xw of [-0.2, 0.08, 0.2]) {
      cyl(xw, 0.055, d * 0.15, 0.021, 0.009, 'z', fire)
      cyl(xw, 0.055, d * 0.157, 0.012, 0.008, 'z', sun)
      for (let k = 0; k < 8; k++)
        box(xw + 0.054 * cos((k * PI) / 4), 0.055 + 0.054 * sin((k * PI) / 4), d * 0.121, 0.006, 0.019, 0.042, C.chr2, 0, 0, (k * PI) / 4)
    }
  }
  // Loose snap-claws resting on the mat beside the rover
  box(-0.29, 0.016, 0.24, 0.065, 0.018, 0.022, gold, 0, 0.42, 0)
  box(0.27, 0.016, 0.23, 0.058, 0.018, 0.022, fire, 0, -0.35, 0)
}

// ---- 3. Salvage Truck ------------------------------------------------------------------
export function salvageTruck(F) {
  const {box, cyl, ball, beam, sign, put} = F,
    ox = -0.14
  const X = v => v + ox
  box(X(0), 0.075, 0, 0.52, 0.04, 0.18, C.bl)
  box(X(-0.19), 0.15, 0, 0.14, 0.12, 0.18, C.ivo)
  box(X(-0.19), 0.1, 0, 0.145, 0.04, 0.185, C.bl)
  box(X(-0.265), 0.16, 0, 0.012, 0.05, 0.16, C.teal)
  box(X(-0.268), 0.1, 0, 0.02, 0.05, 0.17, C.chr)
  box(X(-0.272), 0.105, 0, 0.01, 0.018, 0.14, mint, 0, 0, 0, true)
  box(X(-0.17), 0.175, 0.09, 0.08, 0.05, 0.006, C.teal)
  for (const dz of [-0.05, 0, 0.05]) box(X(-0.19), 0.222, dz, 0.025, 0.012, 0.025, C.org, 0, 0, 0, true)
  cyl(X(-0.03), 0.085, 0.105, 0.03, 0.12, 'x', C.sil)
  for (const lx of [-0.16, 0.1, 0.2])
    for (const lz of [-0.095, 0.095]) {
      cyl(X(lx), 0.06, lz, 0.06, 0.045, 'z', C.blk)
      cyl(X(lx), 0.06, lz + Math.sign(lz) * 0.024, 0.034, 0.01, 'z', C.bl)
      cyl(X(lx), 0.06, lz + Math.sign(lz) * 0.03, 0.014, 0.008, 'z', gold)
    }
  // lime dump bed raised on a hydraulic ram
  const a = 0.7,
    L = 0.32,
    hx = X(0.245),
    hy = 0.105,
    cx = hx - (L / 2) * cos(a),
    cy = hy + (L / 2) * sin(a),
    nx = sin(a),
    ny = cos(a)
  box(cx, cy, 0, L, 0.025, 0.17, C.lime, 0, 0, -a)
  for (const sz of [-1, 1]) {
    box(cx + nx * 0.035, cy + ny * 0.035, sz * 0.08, L, 0.07, 0.014, C.lime, 0, 0, -a)
  }
  box(cx - (cos(a) * L) / 2 + nx * 0.035, cy + (sin(a) * L) / 2 + ny * 0.035, 0, 0.014, 0.07, 0.17, '#7fb826', 0, 0, -a)
  for (let i = 1; i < 5; i++)
    for (const sz of [-1, 1])
      box(
        cx + cos(a) * (L / 2 - (i * L) / 5) * -1 + nx * 0.035,
        cy + sin(a) * (L / 2 - (i * L) / 5) + ny * 0.035,
        sz * 0.088,
        0.012,
        0.07,
        0.01,
        '#6fa322',
        0,
        0,
        -a,
      )
  beam([X(0.03), 0.095, 0], [cx + 0.015, cy - 0.02, 0], 0.009, C.chr2)
  beam([X(0.03), 0.095, 0], [X(0.07), 0.15, 0], 0.013, C.sild)
  cyl(hx, hy, 0, 0.014, 0.17, 'z', C.sild)
  // wooden ramp and the reworked coupler sliding down it
  box(X(0.4), 0.065, 0, 0.28, 0.016, 0.12, '#c9893f', 0, 0, -0.34)
  for (const sz of [-1, 1]) box(X(0.4), 0.075, sz * 0.06, 0.28, 0.03, 0.012, '#8f5f2a', 0, 0, -0.34)
  const kx = X(0.455),
    ky = 0.065
  coupler(F, kx, ky + 0.045, 0, 0.065)
  put('glowSeed', kx, ky + 0.045, 0.01, 0.065, 0.065, 0.04, berry)
  // Indigo helmeted mini-bot driver with gold overhead sensor hoop & ear-knobs
  eye(F, -0.322, 0.277, 0, 0.06, '#543ac9')
  put('band', -0.322, 0.284, 0, 0.089, 0.094, 0.067, gold)
  for (const d of [-1, 1]) {
    cyl(-0.322 + d * 0.058, 0.277, 0, 0.018, 0.016, 'x', gold)
    beam([-0.322 + d * 0.042, 0.232, 0.02], [-0.308 + d * 0.048, 0.205, 0.065], 0.011, '#543ac9')
  }
  box(-0.387, 0.18, 0, 0.044, 0.08, 0.188, C.ivo, 0, 0, 0.38)
  for (const d of [-1, 1]) beam([-0.397, 0.13, d * 0.085], [-0.374, 0.215, d * 0.085], 0.009, steel)
  // title tab
  box(X(0.2), 0.02, 0.03, 0.62, 0.03, 0.3, C.navy)
  sign('Salvage Truck', X(-0.04), 0.022, 0.183, 0.3, 0.05, C.navy, C.ivo)
}

// ---- 4. Mobile Mechanic -------------------------------------------
export function mobileMechanic(F) {
  const {box, cyl, ball, beam, put, plate} = F
  const BODY = '#208d98',
    BODYDK = '#282d35',
    BODYHI = '#578bb6',
    TEAL = '#2ad6bd'
  const ORG = '#ff7c1a',
    ORGGL = '#ffae38',
    WARM = '#ffe8a2',
    LIME = '#8eff30',
    LIMEC = '#e6ffc0'
  // sculpted alien pod van lower chassis, step running boards & glowing orange underbody
  box(-0.09, 0.068, 0, 0.5, 0.034, 0.21, BODYDK)
  box(-0.09, 0.042, 0, 0.38, 0.01, 0.13, ORG, 0, 0, 0, true)
  box(-0.05, 0.01, 0.03, 0.24, 0.003, 0.17, '#ff9436', 0, 0, 0, true) // soft warm-orange underbody bounce on mat
  for (const sz of [-1, 1]) {
    box(-0.055, 0.052, sz * 0.118, 0.21, 0.015, 0.034, BODYDK) // side running board step
    box(-0.055, 0.064, sz * 0.11, 0.19, 0.01, 0.018, TEAL) // teal sill trim accent
    box(-0.055, 0.038, sz * 0.116, 0.195, 0.009, 0.016, ORGGL, 0, 0, 0, true) // glowing orange underbody strip
  }
  // smooth alien wedge nose & front cab (zero Earth van grilles or maker badges)
  box(-0.24, 0.095, 0, 0.22, 0.068, 0.215, BODY)
  box(-0.325, 0.072, 0, 0.095, 0.042, 0.195, BODYDK) // sculpted lower chin bumper
  put('saw', -0.29, 0.092, 0, 0.15, 0.078, 0.205, BODY) // tapered wedge nose cowl
  box(-0.275, 0.118, 0, 0.12, 0.024, 0.19, BODYHI, 0, 0, 0.36) // smooth nose hood bevel
  for (const sz of [-1, 1]) {
    box(-0.322, 0.098, sz * 0.084, 0.048, 0.018, 0.024, '#d8f6ff', 0, sz * -0.28, 0.22, true) // sleek ice-blue alien LED headlights
    ball(-0.338, 0.069, sz * 0.082, 0.011, 0.009, 0.011, ORGGL, true, 'seed') // amber corner fog pips
    box(-0.135, 0.142, sz * 0.113, 0.042, 0.026, 0.012, TEAL) // teal front flank intake accent
  }
  // clear bubble canopy over wedge nose & visible cockpit interior (seats + glowing cyan holo-dash)
  ball(-0.195, 0.14, 0, 0.145, 0.118, 0.104, '#9ccadc', false, 'dome')
  ball(-0.248, 0.14, 0, 0.095, 0.052, 0.094, '#b6deee', false, 'round')
  for (const sz of [-1, 1]) {
    beam([-0.31, 0.112, sz * 0.096], [-0.165, 0.248, sz * 0.095], 0.008, BODYDK) // curved canopy A-pillar frame
    box(-0.145, 0.148, sz * 0.042, 0.042, 0.068, 0.038, BODYDK, 0, 0, -0.14) // cab bucket seat
  }
  box(-0.225, 0.134, 0, 0.048, 0.028, 0.125, BODYDK, 0, 0, -0.25) // cockpit dash
  box(-0.22, 0.148, 0, 0.018, 0.022, 0.085, '#48e8ff', 0, 0, -0.25, true) // glowing cyan holo-console inside cab
  // cab B-pillar bulkhead, roof crest & glowing amber roof beacon
  box(-0.09, 0.165, 0, 0.042, 0.182, 0.226, BODY)
  for (const sz of [-1, 1]) box(-0.09, 0.14, sz * 0.115, 0.044, 0.024, 0.008, TEAL)
  box(-0.135, 0.252, 0, 0.098, 0.026, 0.196, BODY)
  box(-0.145, 0.27, 0, 0.032, 0.017, 0.056, '#ffaa30', 0, 0, 0, true) // glowing amber roof beacon
  // curved glowing-tip tendril antenna arching forward from cab roof
  beam([-0.165, 0.264, 0], [-0.178, 0.312, 0], 0.006, BODYDK)
  beam([-0.178, 0.312, 0], [-0.21, 0.356, 0], 0.005, BODYDK)
  beam([-0.21, 0.356, 0], [-0.25, 0.383, 0], 0.005, BODYDK)
  beam([-0.25, 0.383, 0], [-0.286, 0.393, 0], 0.005, BODYDK)
  ball(-0.294, 0.395, 0, 0.013, 0.01, 0.01, ORGGL, true, 'seed')
  ball(-0.3, 0.396, 0, 0.007, 0.007, 0.007, '#fff2a8', true, 'seed')
  // rear body bulkhead, curved shoulders, roof hinge spine & vertical red tail lights
  box(0.148, 0.165, 0, 0.052, 0.184, 0.226, BODY)
  for (const sz of [-1, 1]) {
    box(0.148, 0.138, sz * 0.115, 0.054, 0.024, 0.008, TEAL)
    box(0.176, 0.142, sz * 0.096, 0.01, 0.066, 0.022, '#e22a24', 0, 0, 0, true) // rear LED tail lights
  }
  box(0.028, 0.26, 0, 0.245, 0.022, 0.092, BODYDK) // roof spine carrying gull-wing hinges
  // chunky round wheels with glowing orange rims, off-road treads & riveted fender flares
  for (const lx of [-0.202, 0.082]) {
    for (const sz of [-1, 1]) {
      // sculpted wheel arch flare + silver rivets
      for (let i = 0; i < 5; i++) {
        const a = PI * 0.15 + (i * PI * 0.7) / 4
        box(lx + cos(a) * 0.074, 0.068 + sin(a) * 0.074, sz * 0.12, 0.034, 0.016, 0.042, BODYDK, 0, 0, a - PI / 2)
        ball(lx + cos(a) * 0.079, 0.068 + sin(a) * 0.079, sz * 0.138, 0.004, 0.004, 0.004, C.sil, false, 'seed')
      }
      // chunky treaded dark tyre
      const wz = sz * 0.126
      cyl(lx, 0.068, wz, 0.06, 0.054, 'z', C.blk)
      for (let i = 0; i < 8; i++) {
        const t = (i * PI) / 4
        box(lx + cos(t) * 0.058, 0.068 + sin(t) * 0.058, wz, 0.013, 0.014, 0.052, '#202228', 0, 0, t)
      }
      // glowing hot-orange outer rim ring + recessed dark dish + lug bolts + glowing orange hub core
      const fo = wz + sz * 0.027
      put('band', lx, 0.068, fo, 0.043, 0.043, 0.075, ORG, 0, 0, 0, true)
      cyl(lx, 0.068, wz + sz * 0.022, 0.037, 0.012, 'z', BODYDK)
      put('band', lx, 0.068, fo + sz * 0.002, 0.015, 0.015, 0.055, ORGGL, 0, 0, 0, true)
      for (let i = 0; i < 6; i++) {
        const t = (i * PI) / 3
        ball(lx + cos(t) * 0.026, 0.068 + sin(t) * 0.026, fo + sz * 0.002, 0.004, 0.004, 0.004, C.sil, false, 'seed')
      }
    }
  }
  // sculpted silver open-end/box-end wrench clipped vertically to viewer-facing cab B-pillar
  box(-0.094, 0.168, 0.126, 0.017, 0.118, 0.008, C.sil)
  box(-0.094, 0.168, 0.13, 0.007, 0.086, 0.004, C.sild) // recessed wrench handle flute
  box(-0.106, 0.234, 0.126, 0.014, 0.032, 0.009, C.sil, 0, 0, 0.32) // left jaw prong
  box(-0.082, 0.234, 0.126, 0.014, 0.032, 0.009, C.sil, 0, 0, -0.32) // right jaw prong
  box(-0.094, 0.222, 0.126, 0.036, 0.016, 0.009, C.sil) // jaw neck
  cyl(-0.094, 0.104, 0.126, 0.016, 0.009, 'z', C.sil) // box-end ring
  cyl(-0.094, 0.104, 0.128, 0.008, 0.01, 'z', BODYDK) // box-end cutout
  box(-0.094, 0.154, 0.13, 0.028, 0.018, 0.014, ORG) // orange mounting clip over teal pillar trim
  // ---- warm-lit open service interior (socket shelf, red tool drawers, pegboard & hanging tools) ----
  box(0.028, 0.078, 0, 0.2, 0.01, 0.2, BODYDK) // diamond-plate workshop floor
  box(0.028, 0.165, -0.098, 0.2, 0.174, 0.014, '#20242c') // perforated pegboard back wall
  // warm interior ceiling LED lamps + vertical warm rear bulkhead light bar
  for (const lx of [-0.015, 0.072]) box(lx, 0.247, -0.028, 0.052, 0.008, 0.018, WARM, 0, 0, 0, true)
  box(0.12, 0.152, 0.016, 0.008, 0.088, 0.016, WARM, 0, 0, 0, true)
  // red tool drawer cabinets with stacked drawers, dark seams & silver pull handles
  box(-0.008, 0.112, -0.054, 0.118, 0.066, 0.068, BODYDK)
  box(-0.008, 0.148, -0.054, 0.122, 0.01, 0.072, C.sild) // main workbench countertop
  for (const dx of [-0.036, 0.02])
    for (let r = 0; r < 3; r++) {
      const dy = 0.09 + r * 0.02
      box(dx, dy, -0.018, 0.05, 0.016, 0.008, C.red)
      box(dx, dy + 0.004, -0.012, 0.03, 0.003, 0.004, C.sil)
    }
  box(0.086, 0.106, -0.058, 0.052, 0.052, 0.058, BODYDK) // secondary right tool chest
  box(0.086, 0.135, -0.058, 0.056, 0.008, 0.062, C.sild)
  for (let r = 0; r < 2; r++) {
    const dy = 0.094 + r * 0.022
    box(0.086, dy, -0.027, 0.044, 0.017, 0.008, C.red)
    box(0.086, dy + 0.004, -0.021, 0.026, 0.003, 0.004, C.sil)
  }
  // socket shelf on workbench top: 5 graduated shiny silver sockets + compact vise
  for (let i = 0; i < 5; i++) {
    const sx = -0.05 + i * 0.021,
      sh = 0.018 + i * 0.003
    cyl(sx, 0.153 + sh / 2, -0.042, 0.0075, sh, 'y', C.sil)
    cyl(sx, 0.153 + sh + 0.001, -0.042, 0.0045, 0.003, 'y', BODYDK)
  }
  box(0.086, 0.146, -0.05, 0.028, 0.016, 0.024, BODYHI) // compact bench vise
  // upper pegboard shelf + hanging row of silver wrenches + yellow cordless power drill + rear-wall screwdrivers
  box(0.042, 0.18, -0.076, 0.134, 0.008, 0.032, BODYHI)
  for (let i = 0; i < 7; i++) {
    const wx = -0.004 + i * 0.016,
      wl = 0.04 + (i % 3) * 0.005
    box(wx, 0.214, -0.086, 0.005, wl, 0.004, C.sil)
    cyl(wx, 0.214 + wl / 2, -0.086, 0.0055, 0.005, 'z', C.sil)
  }
  // yellow & black cordless power drill docked on left pegboard
  box(-0.042, 0.206, -0.074, 0.032, 0.016, 0.014, C.yel) // drill motor body
  cyl(-0.022, 0.206, -0.074, 0.006, 0.014, 'x', C.blk) // drill chuck
  box(-0.046, 0.192, -0.074, 0.01, 0.022, 0.011, C.yel, 0, 0, -0.18) // drill grip
  box(-0.048, 0.18, -0.074, 0.02, 0.008, 0.014, C.blk) // battery pack
  // racked screwdrivers on inner rear bulkhead
  for (let i = 0; i < 3; i++) {
    box(0.116, 0.156, -0.042 - i * 0.014, 0.006, 0.026, 0.006, C.sil)
    box(0.116, 0.174, -0.042 - i * 0.014, 0.008, 0.014, 0.008, C.yel)
  }
  // ---- lifted dual gull-wing roof lids (viewer-side lid carries Mobile Mechanic wrench lettering) ----
  // near (viewer-facing) gull-wing lid
  for (const hx of [-0.032, 0.088]) {
    cyl(hx, 0.262, 0.042, 0.012, 0.024, 'x', BODYDK) // roof hinge knuckle
    beam([hx, 0.256, 0.038], [hx, 0.294, 0.084], 0.004, C.sil) // lift strut
  }
  box(0.028, 0.309, 0.075, 0.232, 0.014, 0.115, BODY, -0.96) // upper curved gull-wing shoulder
  box(0.028, 0.344, 0.1, 0.23, 0.01, 0.022, TEAL, -0.96) // teal lid crown accent
  box(0.028, 0.312, 0.14, 0.235, 0.108, 0.014, BODY, -0.65) // angled outer display lid flap
  plate('mm-lid', 1024, 380, mechanicLidLogo, 0.028, 0.3175, 0.1472, 0.222, 0.098, -0.65, 0, 0)
  // far (-lz) lifted gull-wing lid completing the twin gull-wing alien workshop silhouette
  box(0.028, 0.309, -0.075, 0.232, 0.014, 0.115, BODY, 0.96)
  box(0.028, 0.344, -0.1, 0.23, 0.01, 0.022, TEAL, 0.96)
  box(0.028, 0.312, -0.14, 0.235, 0.108, 0.014, BODY, 0.65)
  box(0.028, 0.364, -0.106, 0.042, 0.016, 0.024, '#ffaa30', 0, 0, 0, true) // far-lid amber marker beacon
  // ---- rear fold-out hazard-striped service bay deck + articulated gunmetal 3-prong clamp holding glowing lime orb ----
  box(0.285, 0.086, 0, 0.215, 0.014, 0.204, '#3a404a') // fold-out service bay deck
  for (let i = 0; i < 5; i++) box(0.215 + i * 0.038, 0.094, 0, 0.008, 0.003, 0.175, BODYDK) // deck tread ribs
  // yellow-and-black hazard-striped edges along front (+lz) and rear (+lx) perimeter of fold-out deck
  for (let i = 0; i < 9; i++) box(0.192 + i * 0.024, 0.082, 0.105, 0.022, 0.016, 0.007, i % 2 ? C.blk : C.yel)
  for (let i = 0; i < 8; i++) box(0.394, 0.082, -0.088 + i * 0.025, 0.007, 0.016, 0.022, i % 2 ? C.blk : C.yel)
  // angled folding support legs & stabilizer bar resting squarely on the table mat
  for (const sz of [-1, 1]) {
    beam([0.352, 0.08, sz * 0.082], [0.368, 0.012, sz * 0.09], 0.008, BODYDK)
    box(0.368, 0.011, sz * 0.09, 0.026, 0.008, 0.026, BODYDK)
  }
  beam([0.36, 0.046, -0.086], [0.36, 0.046, 0.086], 0.006, BODYHI)
  // articulated gunmetal robotic arm + 3-prong clamp (replaces old little yellow claw arm)
  cyl(0.206, 0.1, 0, 0.026, 0.018, 'y', BODYDK) // deck turntable base
  cyl(0.206, 0.112, 0, 0.018, 0.012, 'y', BODYHI)
  beam([0.206, 0.114, 0], [0.254, 0.234, 0], 0.014, BODYHI) // lower articulated arm
  cyl(0.254, 0.234, 0, 0.018, 0.032, 'z', BODYDK)
  cyl(0.254, 0.234, 0.018, 0.008, 0.008, 'z', C.sil) // elbow hinge
  beam([0.254, 0.234, 0], [0.315, 0.206, 0], 0.012, BODYHI) // forearm
  // curved hydraulic power hose arching over the elbow
  beam([0.216, 0.182, 0], [0.248, 0.264, 0], 0.005, C.blk)
  beam([0.248, 0.264, 0], [0.292, 0.254, 0], 0.005, C.blk)
  beam([0.292, 0.254, 0], [0.315, 0.214, 0], 0.005, C.blk)
  cyl(0.315, 0.194, 0, 0.018, 0.024, 'y', BODYDK) // wrist clamp collar
  cyl(0.315, 0.184, 0, 0.022, 0.008, 'y', BODYHI)
  // articulated 3-prong clamp cradling the glowing lime orb
  for (let i = 0; i < 3; i++) {
    const t = PI / 6 + (i * 2 * PI) / 3
    const p0 = [0.315 + cos(t) * 0.016, 0.184, sin(t) * 0.016]
    const p1 = [0.315 + cos(t) * 0.045, 0.16, sin(t) * 0.045]
    const p2 = [0.315 + cos(t) * 0.033, 0.124, sin(t) * 0.033]
    beam(p0, p1, 0.008, BODYHI)
    ball(p1[0], p1[1], p1[2], 0.009, 0.009, 0.009, BODYDK)
    beam(p1, p2, 0.007, BODYDK)
    ball(p2[0], p2[1], p2[2], 0.007, 0.007, 0.007, C.sil)
  }
  // glowing lime energy orb suspended cleanly inside the 3-prong clamp + deck bounce glow
  ball(0.315, 0.142, 0, 0.034, 0.034, 0.034, LIME, true, 'seed')
  ball(0.315, 0.142, 0, 0.02, 0.02, 0.02, LIMEC, true, 'seed')
  put('glowSeed', 0.315, 0.142, 0, 0.056, 0.056, 0.056, LIME)
  cyl(0.315, 0.094, 0, 0.046, 0.003, 'y', '#6ce026', true)
  // Expressive tripod repair bot adjusting the glowing lime orb
  eye(F, 0.243, 0.242, 0.009, 0.043, TEAL)
  cyl(0.243, 0.202, 0.004, 0.044, 0.014, 'y', gold)
  for (const d of [-1, 1]) {
    beam([0.242, 0.218, 0], [0.222, 0.102, d * 0.08], 0.009, C.ivo)
    beam([0.243 + d * 0.02, 0.275, 0.005], [0.243 + d * 0.038, 0.312, 0.01], 0.005, gold)
    ball(0.243 + d * 0.038, 0.312, 0.01, 0.01, 0.01, 0.01, LIME, true, 'seed')
    beam([0.243, 0.212, d * 0.028], [0.285, 0.176, d * 0.028], 0.007, steel)
  }
  beam([0.242, 0.218, 0], [0.265, 0.102, 0], 0.009, C.ivo)
}

// ---- 5. Link Kit ------------------------------------------------------
// navy ribbed shield case, bronze bevel, silver peaks, nameplate and piston point. No L and K: the
// parts are a red slotted link, a silver link and a bronze crank, so the hero is a working linkage.
export function linkKit(F) {
  const {box, cyl, ball, beam, sign, put} = F,
    cy = 0.23
  box(0, 0.015, -0.02, 0.22, 0.03, 0.12, C.navy)
  box(0, cy - 0.055, -0.04, 0.3, 0.17, 0.06, C.navy2)
  const hex = (dz, w, rect, tri1, tri2, col, d) => {
    box(0, cy, dz, w, rect, d, col)
    put('tri', 0, cy + rect / 2, dz, w, tri1, d, col)
    put('tri', 0, cy - rect / 2, dz, w, tri2, d, col, 0, 0, PI)
  }
  hex(0, 0.32, 0.17, 0.05, 0.1, C.brz, 0.026)
  hex(0.0135, 0.285, 0.15, 0.04, 0.085, C.navy, 0.008)
  for (const [x, h, w, c] of [[0, 0.06, 0.1, C.sil], [-0.075, 0.04, 0.075, C.sild], [0.075, 0.04, 0.075, C.sild]])
    put('tri', x, cy + 0.02, 0.019, w, h, 0.004, c)
  box(0, cy + 0.075, 0.0175, 0.22, 0.006, 0.003, C.sild)
  // linkage: red slotted link, silver link, bronze crank with an orange knob
  box(-0.0575, cy + 0.01, 0.022, 0.125, 0.03, 0.008, C.red, 0, 0, 1.107)
  box(-0.0575, cy + 0.01, 0.0265, 0.07, 0.008, 0.004, C.blk, 0, 0, 1.107)
  box(0.0325, cy + 0.01, 0.0255, 0.16, 0.026, 0.008, C.sil, 0, 0, 0.852)
  box(0.0325, cy + 0.01, 0.03, 0.09, 0.008, 0.004, C.sild, 0, 0, 0.852)
  for (const [x, y] of [[-0.085, -0.045], [-0.03, 0.065], [0.085, 0.07]])
    cyl(x, cy + y, 0.032, 0.008, 0.01, 'z', C.sil)
  beam([0.085, cy + 0.07, 0.028], [0.075, cy - 0.03, 0.028], 0.005, C.brz)
  cyl(0.075, cy - 0.04, 0.024, 0.032, 0.01, 'z', C.brz)
  cyl(0.09, cy - 0.055, 0.032, 0.009, 0.02, 'z', C.org)
  // A chunky red crank-driven walking linkage robot alongside the intact presentation shield.
  box(0.287, 0.012, 0.054, 0.24, 0.014, 0.14, C.navy)
  eye(F, 0.284, 0.325, 0.052, 0.053, C.red)
  for (const d of [-1, 1]) {
    beam([0.284 + d * 0.028, 0.365, 0.052], [0.284 + d * 0.046, 0.404, 0.052], 0.006, gold)
    ball(0.284 + d * 0.046, 0.404, 0.052, 0.012, 0.012, 0.012, sun, true, 'seed')
  }
  box(0.287, 0.229, 0.054, 0.138, 0.072, 0.066, fire)
  cyl(0.289, 0.226, 0.094, 0.052, 0.024, 'z', ink)
  cyl(0.289, 0.226, 0.113, 0.038, 0.014, 'z', gold)
  cyl(0.316, 0.242, 0.132, 0.014, 0.048, 'z', fire)
  for (const d of [-1, 1]) {
    const x = 0.287 + d * 0.076
    beam([x, 0.232, 0.05], [x + d * 0.038, 0.134, 0.051], 0.019, C.red)
    cyl(x + d * 0.038, 0.134, 0.051, 0.026, 0.064, 'z', steel)
    cyl(x + d * 0.038, 0.134, 0.085, 0.012, 0.012, 'z', gold)
    beam([x + d * 0.038, 0.134, 0.051], [x - d * 0.016, 0.024, 0.051], 0.017, C.red)
    box(x - d * 0.016, 0.019, 0.052, 0.082, 0.038, 0.086, ink)
    box(x - d * 0.016, 0.032, 0.085, 0.064, 0.014, 0.026, gold)
  }
  // nameplate band, piston and clasps
  box(0, cy - 0.078, 0.022, 0.29, 0.032, 0.008, C.navy)
  box(0, cy - 0.058, 0.024, 0.29, 0.004, 0.006, C.brz)
  box(0, cy - 0.098, 0.024, 0.29, 0.004, 0.006, C.brz)
  sign('Link Kit', 0, cy - 0.078, 0.0265, 0.19, 0.022, C.navy, '#e0aa6a')
  cyl(0, cy - 0.125, 0.022, 0.014, 0.032, 'y', C.sil)
  cyl(0, cy - 0.152, 0.022, 0.014, 0.014, 'z', C.sil)
  cyl(0, cy - 0.152, 0.0, 0.007, 0.06, 'z', C.navy)
  for (const sx of [-1, 1]) {
    box(sx * 0.17, cy - 0.02, 0.0, 0.02, 0.035, 0.03, C.brz)
    box(sx * 0.115, cy + 0.098, 0.0, 0.03, 0.015, 0.03, C.brz, 0, 0, -sx * 0.35)
  }
}

// ---- 6. Clickle Lab Grabber -------------------------------------------
export function clickle(F) {
  const {box, cyl, ball, beam, sign, put} = F,
    mx = -0.075,
    cy = 0.265,
    R = 0.125
  box(mx, 0.04, 0, 0.46, 0.08, 0.09, C.bl)
  sign('Clickle', mx - 0.05, 0.05, 0.046, 0.27, 0.06, C.bl, C.lime)
  box(mx + 0.125, 0.025, 0.047, 0.12, 0.03, 0.004, C.yel)
  sign('Grabber', mx + 0.125, 0.025, 0.05, 0.11, 0.024, C.yel, C.navy)
  box(mx - 0.14, 0.016, 0.047, 0.06, 0.026, 0.004, C.cyan)
  sign('Lab', mx - 0.14, 0.016, 0.05, 0.055, 0.022, C.cyan, C.navy)
  // C shaped clear tray, built from a ring of pale tiles with the cobalt rail on the outside
  const a0 = 0.62,
    a1 = 2 * PI - 0.62,
    n = 14
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / (n - 1),
      x = mx + cos(a) * R,
      y = cy + sin(a) * R
    put('glass', x, y, -0.012, 0.084, 0.064, 0.012, '#d9ecf3', 0, 0, a)
  }
  const pc = [C.bl, C.lime, C.teal, C.org, C.pink],
    bars = 11
  for (let i = 0; i < bars; i++) {
    const a = a0 + 0.13 + ((a1 - a0 - 0.26) * i) / (bars - 1),
      r = R + ((i % 3) - 1) * 0.012
    box(mx + cos(a) * r, cy + sin(a) * r, 0.004, 0.07, 0.022, 0.02, pc[(i * 2) % 5], 0, 0, a + PI / 2)
    if (i % 2 == 0)
      ball(mx + cos(a + 0.2) * (R - 0.014), cy + sin(a + 0.2) * (R - 0.014), 0.01, 0.013, 0.013, 0.013, i % 4 ? C.pink : C.org)
  }
  for (let i = 0; i < 7; i++) {
    const a = a0 + 0.1 + ((a1 - a0 - 0.2) * i) / 6
    box(mx + cos(a) * (R + 0.052), cy + sin(a) * (R + 0.052), 0.0, 0.07, 0.014, 0.016, C.bl, 0, 0, a + PI / 2)
  }
  // A sprung two-finger pick-up droid proudly raising a luminous raspberry orb beside the pack
  const gx = 0.28
  box(gx, 0.03, 0.03, 0.11, 0.06, 0.11, C.bl)
  box(gx, 0.062, 0.03, 0.116, 0.01, 0.116, gold)
  ball(gx, 0.1, 0.03, 0.022, 0.022, 0.022, neonPink, true)
  beam([gx, 0.1, 0.03], [gx - 0.055, 0.215, 0.03], 0.013, C.lime)
  beam([gx, 0.1, 0.03], [gx + 0.055, 0.215, 0.03], 0.013, C.teal)
  ball(gx - 0.055, 0.215, 0.03, 0.016, 0.016, 0.016, gold)
  ball(gx + 0.055, 0.215, 0.03, 0.016, 0.016, 0.016, gold)
  beam([gx - 0.055, 0.215, 0.03], [gx - 0.028, 0.28, 0.03], 0.011, C.org)
  beam([gx + 0.055, 0.215, 0.03], [gx + 0.028, 0.28, 0.03], 0.011, C.org)
  ball(gx, 0.312, 0.03, 0.048, 0.048, 0.048, neonPink, true)
  put('glowSeed', gx, 0.312, 0.03, 0.076, 0.076, 0.076, neonPink)
  eye(F, gx, 0.126, 0.058, 0.046, C.bl)
  for (let i = 0; i < 4; i++) cyl(gx, 0.068 + i * 0.012, 0.03, 0.038, 0.006, 'y', i % 2 ? gold : steel)
}

// ---- 7. Bedrock Lift Bridge ----------------------------------------------------------------
// Same strata colours and cream deck, new toy: an arched stone tower, a stepped pier, a lifting deck and a floating lime keystone counterweight.
export function bedrock(F) {
  const {box, cyl, ball, beam, sign, put} = F
  const strata = ['#e8ddc6', '#566847', '#c4623f', '#dccb8f', '#3b4652']
  box(0, 0.015, 0, 0.74, 0.03, 0.32, C.olive)
  box(0.02, 0.036, 0, 0.16, 0.008, 0.3, '#3fb0c6')
  for (const [x, z] of [[-0.02, 0.07], [0.05, -0.06], [0.02, 0.0]])
    box(x, 0.042, z, 0.05, 0.004, 0.02, '#bfeaf2')
  sign('Lift Bridge', 0, 0.015, 0.162, 0.26, 0.04, C.olive, C.ivo)
  strata.forEach((c, i) =>
    box(-0.205 + (i % 2 ? 0.006 : -0.006), 0.03 + 0.026 + i * 0.052, 0, 0.22 - (i % 3) * 0.01, 0.052, 0.22 - (i % 2) * 0.012, c),
  )
  put('half', -0.205, 0.1, 0.113, 0.07, 0.06, 0.006, '#1e2a33')
  ;['#e8ddc6', '#566847', '#c4623f', '#dccb8f'].forEach((c, i) =>
    box(0.26 + (i % 2 ? 0.004 : -0.004), 0.03 + 0.026 + i * 0.052, 0, 0.2 - i * 0.022, 0.052, 0.2 - i * 0.022, c),
  )
  box(-0.205, 0.296, 0, 0.2, 0.012, 0.12, C.ivo)
  box(0.26, 0.242, 0, 0.12, 0.012, 0.12, C.ivo)
  // lifting deck hinged on the tower, ivory girders and bronze rivets
  const al = 0.4,
    L = 0.3,
    px = -0.1,
    py = 0.305,
    dx = px + (L / 2) * cos(al),
    dy = py + (L / 2) * sin(al)
  box(dx, dy, 0, L, 0.018, 0.12, C.ivo, 0, 0, al)
  for (const sz of [-1, 1]) box(dx, dy + 0.012, sz * 0.06, L, 0.032, 0.012, '#e4d6b4', 0, 0, al)
  for (let i = 0; i < 4; i++) {
    const t = -L / 2 + 0.04 + i * 0.07
    put('post', dx + cos(al) * t, dy + sin(al) * t + 0.02, 0.066, 0.006, 0.01, 0.006, C.brz, PI / 2, 0, 0)
  }
  cyl(px, py, 0, 0.014, 0.14, 'z', C.brz)
  beam([-0.205, 0.296, -0.045], [-0.205, 0.52, -0.045], 0.012, C.ivo)
  beam([-0.205, 0.52, -0.045], [px + L * cos(al), py + L * sin(al) + 0.01, -0.03], 0.004, C.brz)
  beam([-0.205, 0.52, -0.045], [-0.205 + 0.0, 0.43, -0.045], 0.002, C.brz)
  beam([-0.205, 0.52, -0.045], [-0.285, 0.45, -0.045], 0.004, C.brz)
  ball(-0.285, 0.41, -0.045, 0.044, 0.044, 0.044, '#b8f040', true, 'seed')
  put('glowSeed', -0.285, 0.41, -0.045, 0.068, 0.068, 0.068, pear)
  // Expressive two-stilt surveying bot peering over the bridge
  eye(F, 0.275, 0.423, 0, 0.05, fire)
  box(0.275, 0.365, 0, 0.068, 0.044, 0.052, gold)
  for (const d of [-1, 1]) {
    beam([0.275 + d * 0.018, 0.355, 0], [0.275 + d * 0.042, 0.248, 0], 0.01, steel)
    box(0.275 + d * 0.042, 0.257, 0, 0.04, 0.022, 0.052, C.brz)
    beam([0.275 + d * 0.034, 0.372, 0.01], [0.275 + d * 0.062, 0.392, 0.038], 0.008, C.ivo)
  }
  cyl(0.275, 0.466, 0, 0.064, 0.014, 'y', C.ivo)
  ball(0.275, 0.486, 0, 0.018, 0.018, 0.018, pear, true, 'seed')
}
