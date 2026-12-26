// Open-fronted right-hand DIRT ANGEL purple display cabinet (ONLY DIRT ANGEL sign in the room, per #192) with visible 3 mini bikes & 2 rows of boxed racers, tire stack, plus clean non-duplicate showcase pedestal clear of the lime lane.
import {Set3, block, turned, tube, slab, ring, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('shelves')

  const purpleCab = {a: '#623488', b: '#26123c', c: '#9658c6', rough: 0.4, wear: 0.3, coat: 0.38}
  const brass = {a: '#e0a448', b: '#5e3814', c: '#ffe898', rough: 0.26, wear: 0.35}
  const steel = {a: '#485266', b: '#1c2230', c: '#7a88a6', rough: 0.4, wear: 0.35}
  const warmLight = {a: '#ffd470', b: '#c87c18', c: '#fff8d8', k: [1.9], rough: 0.2}
  const pinkBox = {a: '#de4482', b: '#68163c', c: '#ff96c8', rough: 0.32, wear: 0.2, coat: 0.45}
  const creamLetters = {a: '#f8f0dc', b: '#a89c80', c: '#ffffff', rough: 0.3, wear: 0.15, coat: 0.25}
  const rubber = {a: '#20222a', b: '#0c0d12', c: '#3a3e4c', rough: 0.78, wear: 0.45}

  // 1. RIGHT-HAND OPEN-FRONTED PURPLE "DIRT ANGEL" DISPLAY CABINET (x = 3.55, z = -4.95, facing -x into the room)
  const cabX = 3.55
  const cabZ = -4.95
  const cabLen = 3.35
  const cabH = 2.18

  // Solid back panel (at cabX + 0.32) + left/right end cheeks (OPEN front so bikes & boxes are 100% visible!)
  s.add('enamel', block(0.12, cabH, cabLen, 0.02), {at: [cabX + 0.32, cabH / 2, cabZ], a: '#2e1a48', b: '#140a24', c: '#4c2c72', rough: 0.5})
  for (const side of [-1, 1]) {
    s.add('enamel', block(0.72, cabH, 0.14, 0.025), {at: [cabX, cabH / 2, cabZ + side * (cabLen / 2 - 0.07)], ...purpleCab})
  }
  // 4 horizontal shelves + bright warm under-shelf LED strips
  for (const sy of [0.18, 0.60, 1.02, 1.46]) {
    s.add('enamel', block(0.68, 0.065, cabLen - 0.14, 0.012), {at: [cabX, sy, cabZ], ...purpleCab})
    if (sy > 0.25) {
      s.add('lamp', block(0.08, 0.03, cabLen - 0.30, 0.005), {at: [cabX - 0.22, sy - 0.045, cabZ], ...warmLight})
    }
  }
  // Bold purple header fascia with brass trim & the SINGLE "DIRT ANGEL" sign
  s.add('enamel', block(0.78, 0.64, cabLen + 0.12, 0.035), {at: [cabX - 0.02, 1.86, cabZ], ...purpleCab})
  s.add('brass', block(0.82, 0.065, cabLen + 0.16, 0.012), {at: [cabX - 0.02, 1.54, cabZ], ...brass})
  s.add('brass', block(0.82, 0.065, cabLen + 0.16, 0.012), {at: [cabX - 0.02, 2.18, cabZ], ...brass})

  // Center DIRT ANGEL nicely in E11-E12 (z = -4.75, unobstructed!)
  const signZ = -4.75
  const dirtGeo = lettering('DIRT', 0.20, 0.032, {thick: 0.22, thin: 0.10, gap: 0.09}).geo
  const angelGeo = lettering('ANGEL', 0.20, 0.032, {thick: 0.22, thin: 0.10, gap: 0.09}).geo
  s.add('enamel', dirtGeo, {at: [cabX - 0.43, 1.88, signZ], turn: [0, -PI / 2, 0], ...creamLetters})
  s.add('enamel', angelGeo, {at: [cabX - 0.43, 1.64, signZ], turn: [0, -PI / 2, 0], ...creamLetters})

  for (const side of [-1, 1]) {
    s.add('enamel', slab([[0, 0], [side * 0.46, 0.16], [side * 0.34, 0.0], [side * 0.44, -0.10], [0, -0.06]], 0.028, 0.006), {
      at: [cabX - 0.42, 1.78, signZ + side * 0.56],
      turn: [0, -PI / 2, 0],
      ...creamLetters,
    })
  }

  // Top shelf (y = 1.05..1.44): 3 chunky brightly lit alien mini racing bikes!
  const bikeColors = [
    {a: '#ff4a98', b: '#88144a', c: '#ffb0d4'},
    {a: '#38ecd8', b: '#107c7c', c: '#c4fff8'},
    {a: '#ff9028', b: '#8c360c', c: '#ffdc90'},
  ]
  for (let i = 0; i < 3; i++) {
    const bz = cabZ - 0.96 + i * 0.96
    const bx = cabX - 0.06
    const by = 1.18
    for (const dz of [-0.20, 0.20]) {
      s.add('vinyl', ring(0.115, 0.044, {n: 14, m: 6}), {at: [bx, by, bz + dz], turn: [0, PI / 2, 0], smooth: 45, ...rubber})
    }
    s.add('enamel', block(0.16, 0.18, 0.48, 0.032), {at: [bx, by + 0.11, bz], ...bikeColors[i], rough: 0.22, coat: 0.8})
    s.add('steel', tube([[bx, by + 0.24, bz + 0.14], [bx - 0.12, by + 0.30, bz + 0.18]], 0.02, {n: 6, straight: true}), {smooth: 40, ...steel})
  }

  // Lower two shelves (y = 0.22..0.58 and 0.64..1.00): brightly visible boxed pink racers!
  for (const sy of [0.38, 0.80]) {
    for (let i = 0; i < 4; i++) {
      const bz = cabZ - 1.18 + i * 0.78
      s.add('enamel', block(0.38, 0.30, 0.64, 0.016), {at: [cabX - 0.04, sy, bz], ...pinkBox})
      s.add('enamel', block(0.025, 0.18, 0.48, 0.005), {at: [cabX - 0.24, sy + 0.02, bz], a: '#201434', b: '#0c0818', c: '#48346c', rough: 0.14, coat: 0.92})
      s.add('enamel', block(0.035, 0.09, 0.30, 0.012), {at: [cabX - 0.26, sy, bz], a: '#ff80c0', b: '#9a225c', c: '#ffe0f0', rough: 0.22, coat: 0.85})
    }
  }

  // Stack of 4 rubber racing tires standing beside the far end of the shelf
  for (let i = 0; i < 4; i++) {
    s.add('vinyl', ring(0.26, 0.11, {n: 18, m: 8}), {
      at: [3.15, 0.11 + i * 0.20, -6.95],
      turn: [PI / 2, 0, 0],
      smooth: 45,
      ...rubber,
    })
  }

  // 2. MID-RIGHT FREESTANDING RACER SHOWCASE PEDESTAL (cleanly clear of lime lane; NO duplicate "DIRT ANGEL" text!)
  const pedX = 0.22
  const pedZ = -4.45
  const pedW = 0.92
  const pedD = 0.46
  // Lower scuffed steel & brass pedestal base
  s.add('steel', block(pedW, 0.62, pedD, 0.025), {at: [pedX, 0.31, pedZ], a: '#7c788a', b: '#32303e', c: '#b0acc0', rough: 0.44, wear: 0.5})
  s.add('brass', block(pedW + 0.06, 0.08, pedD + 0.06, 0.015), {at: [pedX, 0.04, pedZ], ...brass})
  s.add('brass', block(pedW + 0.06, 0.06, pedD + 0.06, 0.012), {at: [pedX, 0.62, pedZ], ...brass})
  s.add('enamel', slab([[-0.30, 0.06], [0.30, 0.06], [0.18, -0.06], [-0.18, -0.06]], 0.022, 0.005), {
    at: [pedX, 0.34, pedZ + pedD / 2 + 0.012],
    a: '#c43232',
    b: '#581212',
    c: '#f06860',
    rough: 0.34,
  })
  s.add('brass', star(0.11, 0.048, 0.025, 5), {at: [pedX, 0.34, pedZ + pedD / 2 + 0.028], ...brass})

  // Upper deep-purple display housing with dark recessed showcase poster & subtle warm top light
  s.add('enamel', block(pedW, 0.86, pedD, 0.03), {at: [pedX, 1.05, pedZ], a: '#3a2056', b: '#180c2a', c: '#5c3688', rough: 0.42, wear: 0.32, coat: 0.3})
  s.add('brass', block(pedW + 0.04, 0.08, pedD + 0.04, 0.015), {at: [pedX, 1.48, pedZ], ...brass})
  // Brass picture frame around dark poster recess
  s.add('brass', block(0.76, 0.54, 0.04, 0.012), {at: [pedX, 0.94, pedZ + pedD / 2 + 0.01], ...brass})
  s.add('enamel', block(0.66, 0.44, 0.035, 0.008), {at: [pedX, 0.94, pedZ + pedD / 2 + 0.022], a: '#241436', b: '#0e081a', c: '#482868', rough: 0.25, coat: 0.7})
  // Thin warm showcase light strip along top inside the frame
  s.add('lamp', block(0.60, 0.035, 0.02, 0.005), {at: [pedX, 1.13, pedZ + pedD / 2 + 0.038], a: '#ffbe58', b: '#b86814', c: '#fff4c8', k: [1.35]})
  // Stylized pink winged racer relief inside the poster frame
  s.add('enamel', block(0.38, 0.13, 0.05, 0.02), {at: [pedX, 0.88, pedZ + pedD / 2 + 0.048], a: '#e83c8c', b: '#701244', c: '#ff90c4', rough: 0.24, coat: 0.85})
  s.add('enamel', slab([[-0.16, 0], [0.16, 0.16], [0.06, 0.18], [-0.14, 0.04]], 0.025, 0.005), {
    at: [pedX + 0.04, 0.94, pedZ + pedD / 2 + 0.048],
    a: '#ffa0d4',
    b: '#982464',
    c: '#ffe0f0',
    rough: 0.24,
  })
  // Top header badge: stylized winged star emblem (NO duplicate "DIRT ANGEL" lettering!)
  s.add('brass', star(0.14, 0.065, 0.03, 5), {at: [pedX, 1.32, pedZ + pedD / 2 + 0.024], ...brass})
  for (const side of [-1, 1]) {
    s.add('enamel', slab([[0, 0.04], [side * 0.32, 0.08], [side * 0.24, -0.02], [0, -0.04]], 0.022, 0.005), {
      at: [pedX + side * 0.10, 1.32, pedZ + pedD / 2 + 0.018],
      ...creamLetters,
    })
  }

  return {group: s.finish(), tick: () => {}}
}
