// Room shell: oiled oak floor with inlaid golden flowers, gilded mushroom-rib flower ceiling, orange velvet left curtain, purple wavy acoustic wall, record shelves.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sheet} from '../../../style/pbr/parts.mjs'
import {BRASS, BRIGHT_GOLD, CEILING_WOOD, CURTAIN_ORANGE, FELT_PURPLE, FLOOR_OAK, INLAY_GOLD, LAMP_HONEY, LAMP_WARM, WOOD_SHELF} from './looks.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('shell')
  woodenFloor(s)
  mushroomCeiling(s)
  leftCurtainAndShelves(s)
  rightAcousticWall(s)
  backWall(s)
  return {group: s.finish()}
}

function woodenFloor(s) {
  // Oiled warm oak floor
  s.add('wood', block(14, 0.14, 16, 0.01), {at: [1.0, -0.07, -6.5], ...FLOOR_OAK, along: 'z'})
  // Inlaid golden flower medallions across the open dance floor on the right/center
  const flowers = [
    [1.15, -4.75, 0.52],
    [0.85, -6.45, 0.44],
    [2.35, -6.25, 0.48],
    [3.15, -7.25, 0.42],
    [1.65, -7.65, 0.38],
  ]
  for (const [fx, fz, r] of flowers) {
    s.add('brass', turned([[r * 0.22, 0], [r * 0.22, 0.008], [0, 0.009]], 10), {at: [fx, 0.002, fz], ...INLAY_GOLD})
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU
      const g = ball(r * 0.24, 1).scale(1.65, 0.05, 0.55).rotateY(a)
      s.add('brass', g, {at: [fx + r * 0.58 * cos(a), 0.003, fz + r * 0.58 * sin(a)], ...INLAY_GOLD})
    }
  }
}

function mushroomCeiling(s) {
  // Golden flower / mushroom-gill carved wood ceiling centered above the Pulse Garden at [-0.68, 3.85, -3.72]
  const cx = -0.68, cy = 3.88, cz = -3.72
  // Warm honey-lit ceiling backing disc sitting right above the ribs (below the outer roof deck!)
  s.add('lamp', turned([[6.8, 0], [6.8, 0.04], [0, 0.05]], 32), {at: [cx, cy + 0.09, cz], side: 'both', ...LAMP_HONEY})
  // Concentric carved gilded wood rings
  for (const [r, thick, yOff] of [[1.05, 0.11, 0.0], [2.45, 0.13, -0.02], [4.1, 0.15, -0.06], [5.6, 0.16, -0.1]]) {
    s.add('wood', ring(r, thick, {n: 36, m: 8}).rotateX(PI / 2), {at: [cx, cy + yOff, cz], smooth: 45, ...CEILING_WOOD})
  }
  // Radial carved gill ribs fanning out like a mushroom cap from below!
  const ribs = 24
  for (let i = 0; i < ribs; i++) {
    const a = (i / ribs) * TAU
    const c = cos(a), sn = sin(a)
    s.add('wood', tube([
      [cx + 0.35 * c, cy + 0.06, cz + 0.35 * sn],
      [cx + 1.8 * c, cy + 0.01, cz + 1.8 * sn],
      [cx + 3.6 * c, cy - 0.05, cz + 3.6 * sn],
      [cx + 5.6 * c, cy - 0.1, cz + 5.6 * sn],
    ], 0.064, {n: 6}), {smooth: 40, ...CEILING_WOOD})
  }
  // Outer ceiling roof deck well above the honey-glow disc
  s.add('wood', block(16, 0.18, 16, 0.02), {at: [1.2, 4.38, -6.2], ...CEILING_WOOD})
}

function leftCurtainAndShelves(s) {
  // Solid dark wood left wall closing the room behind the orange velvet curtain
  s.add('wood', block(0.3, 4.4, 13.5, 0.03), {at: [-3.65, 2.1, -6.2], ...WOOD_SHELF})
  // Heavy pleated orange-crimson velvet curtain draping the left wall (x = -3.15, z = -1.0..-6.4)
  const cx = -3.15
  const g = sheet((u, v) => {
    const z = -1.0 - u * 5.6
    const fold = 0.14 * sin(u * 14 * PI)
    const pinch = 0.2 * sin(v * PI) * (u < 0.25 ? 1 : 0)
    return [cx + fold + pinch, v * 3.55, z]
  }, 36, 8)
  s.add('velvet', g, {side: 'both', smooth: 55, ...CURTAIN_ORANGE})
  // Gold tieback rope on front curtain fold + drum stool beside it
  s.add('brass', ring(0.24, 0.035, {n: 14, m: 6}).rotateX(PI / 2), {at: [cx + 0.22, 1.25, -1.65], smooth: 45, ...BRIGHT_GOLD})
  s.add('paintedWood', turned([[0.22, 0], [0.25, 0.45], [0.23, 0.92], [0, 0.94]], 12), {
    at: [-2.85, 0, -4.8], smooth: 40, a: '#246674', b: '#10343e', c: '#54a4b0',
  })
  s.add('brass', turned([[0.255, 0.16], [0.255, 0.2], [0.255, 0.72], [0.255, 0.76]], 12), {at: [-2.85, 0, -4.8], ...BRASS})

  // Mid-left record shelves packed with colorful vinyl sleeves (z = -6.8..-9.4)
  s.add('wood', block(2.6, 1.55, 0.55, 0.03), {at: [-0.85, 0.78, -8.4], ...WOOD_SHELF})
  const cols = ['#e84a38', '#3898dc', '#f0b828', '#a848cc', '#58b848', '#f07428']
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 10; i++) {
      s.add('enamel', block(0.22, 0.34, 0.24, 0.01), {
        at: [-1.95 + i * 0.24, 0.34 + row * 0.44, -8.25 + (i % 2) * 0.02],
        a: cols[(i + row * 2) % cols.length], b: '#221028', c: '#ffffff', rough: 0.45,
      })
    }
  }
}

function rightAcousticWall(s) {
  // Wavy purple acoustic-felt upper wall along the right side (x = 4.35, z = -1.5..-10.5) with arched lamp cutouts!
  const wx = 4.35
  // Dark wood lower wall behind the RIFT cabinet
  s.add('wood', block(0.32, 4.2, 11.5, 0.03), {at: [wx + 0.15, 2.0, -6.2], ...WOOD_SHELF})
  // Wavy sculpted purple felt acoustic ribbon across upper wall (y = 2.4..3.85)
  const wave = sheet((u, v) => {
    const z = -1.2 - u * 9.5
    const yBase = 2.45 + 0.35 * sin(u * 4.5 * PI)
    const y = yBase + v * 1.45
    const bulge = 0.28 * sin(v * PI) + 0.18 * cos(u * 4.5 * PI)
    return [wx - bulge, y, z]
  }, 32, 8)
  s.add('velvet', wave, {side: 'both', smooth: 60, ...FELT_PURPLE})
  // Plywood wavy trim molding beneath the purple felt
  const trimPts = Array.from({length: 25}, (_, i) => {
    const u = i / 24
    return [wx - 0.18 - 0.16 * cos(u * 4.5 * PI), 2.42 + 0.35 * sin(u * 4.5 * PI), -1.2 - u * 9.5]
  })
  s.add('wood', tube(trimPts, 0.095, {n: 8}), {smooth: 45, ...CEILING_WOOD})

  // Recessed warm hanging acoustic lanterns nestled inside the wave arches!
  for (const [lz, ly] of [[-2.4, 3.15], [-4.5, 3.05], [-6.6, 2.95], [-8.6, 2.85]]) {
    s.add('brass', tube([[wx - 0.35, ly + 0.55, lz], [wx - 0.35, ly + 0.2, lz]], 0.016, {n: 5, straight: true}), {...BRASS})
    s.add('lamp', turned([[0.12, -0.18], [0.22, 0], [0.16, 0.18], [0, 0.22]], 8), {at: [wx - 0.35, ly, lz], ...LAMP_WARM})
  }
}

function backWall(s) {
  // Back wall closing the room at z = -11.4 with warm paneling and hanging instruments
  s.add('wood', block(12, 4.4, 0.28, 0.03), {at: [1.0, 2.1, -11.4], ...WOOD_SHELF})
  // Hanging wind chimes & stylized lute on the upper center-back
  for (let i = 0; i < 4; i++) {
    s.add('brass', tube([[0.35 + i * 0.07, 3.35, -7.2], [0.35 + i * 0.07, 2.75 + i * 0.06, -7.2]], 0.015, {n: 6, straight: true}), {...BRIGHT_GOLD})
  }
  s.add('wood', ball(0.18, 2).scale(0.85, 1.35, 0.55), {at: [0.85, 2.95, -7.2], smooth: 50, ...CEILING_WOOD})
  s.add('brass', tube([[0.85, 3.15, -7.2], [0.85, 3.75, -7.2]], 0.02, {n: 6, straight: true}), {...BRIGHT_GOLD})
}
