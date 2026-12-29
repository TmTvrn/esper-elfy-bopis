// Carved oak bench with quilted purple velvet cushion and long curling prize ticket trail,
// plus the far-left High-Score Wall with sculpted alien faces and the glowing Midway street lamp.
import {Set3, block, slab, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'
import {
  GOLD,
  RICH_GOLD,
  OLD_GOLD,
  IRON,
  OAK,
  DARK_WOOD,
  VELVET_PURP,
  ARCH_PURP,
  SIGN_NAVY,
  BULB,
  NEON_GOLD,
  NEON_CYAN,
  TICKET,
  CREAM_TEXT,
} from './looks.mjs'

export const ready = true

function buildBench(s) {
  // Stands along the left aisle edge right beyond the Moon Hoops counter: x = -5.15, z = +1.05, facing -z (toward cabinets)
  const bx = -5.15
  const bz = 1.05
  const L = 1.65

  // Carved oak side legs & scrolled armrests
  for (const side of [-1, 1]) {
    const lx = bx + side * (L / 2 - 0.08)
    s.add('wood', block(0.10, 0.44, 0.56, 0.018), {at: [lx, 0.22, bz], ...OAK})
    s.add('wood', block(0.11, 0.14, 0.62, 0.022), {at: [lx, 0.52, bz], ...OAK})
    s.add('wood', turned([[0.055, 0], [0.055, 0.12]], 8), {
      at: [lx, 0.59, bz - 0.25],
      turn: [0, 0, PI / 2],
      smooth: 40,
      ...OAK,
    })
  }

  // Seat deck & scalloped carved oak backrest
  s.add('wood', block(L, 0.07, 0.52, 0.014), {at: [bx, 0.41, bz], ...OAK})
  const backOutline = [
    [-L / 2, 0],
    [L / 2, 0],
    [L / 2, 0.34],
    [L * 0.28, 0.48],
    [0, 0.54],
    [-L * 0.28, 0.48],
    [-L / 2, 0.34],
  ]
  s.add('wood', slab(backOutline, 0.075, 0.018), {at: [bx, 0.42, bz + 0.22], ...OAK})
  // Three brass star medallions on the scalloped backrest
  for (const [ox, oy, r] of [
    [-0.42, 0.72, 0.065],
    [0, 0.78, 0.085],
    [0.42, 0.72, 0.065],
  ]) {
    s.add('brass', star(r, r * 0.44, 0.018, 5), {at: [bx + ox, oy, bz + 0.205], ...RICH_GOLD})
  }

  // Quilted purple velvet seat cushion (3 tufted bolsters)
  for (let i = -1; i <= 1; i++) {
    s.add('velvet', block(0.49, 0.10, 0.46, 0.036), {at: [bx + i * 0.50, 0.49, bz - 0.01], smooth: 70, ...VELVET_PURP})
    s.add('brass', ball(0.018, 1), {at: [bx + i * 0.50, 0.54, bz - 0.01], smooth: 50, ...GOLD})
  }

  // Long curling ribbon of golden prize tickets spilling off the bench cushion onto the dark floor!
  const ribbonPts = [
    [bx + 0.42, 0.55, bz + 0.05],
    [bx + 0.38, 0.55, bz - 0.24],
    [bx + 0.34, 0.42, bz - 0.32],
    [bx + 0.28, 0.22, bz - 0.26],
    [bx + 0.34, 0.06, bz - 0.36],
    [bx + 0.48, 0.022, bz - 0.60],
    [bx + 0.62, 0.022, bz - 0.44],
    [bx + 0.78, 0.022, bz - 0.72],
    [bx + 0.96, 0.022, bz - 0.54],
  ]
  s.add('paper', tube(ribbonPts, 0.056, {n: 4, steps: 32}), {size: [1, 0.26, 1], ...TICKET})
}

function buildHighScoreWall(s) {
  // Tall arched purple-indigo High-Score Board behind the far end of the arcade row: x = -11.4, z = -1.2, facing +x toward camera!
  const wx = -11.4
  const wz = -1.1
  const W = 2.9
  const H = 3.2

  // Main arched board slab in dark violet-indigo
  const boardPts = [
    [-W / 2, 0],
    [W / 2, 0],
    [W / 2, H - 0.35],
    [W * 0.32, H - 0.05],
    [0, H + 0.12],
    [-W * 0.32, H - 0.05],
    [-W / 2, H - 0.35],
  ]
  s.add('paintedWood', slab(boardPts, 0.18, 0.025), {
    at: [wx, 0.05, wz],
    turn: [0, PI / 2, 0],
    ...ARCH_PURP,
  })
  // Recessed dark chalkboard/enamel center panel
  s.add('enamel', block(0.06, 2.55, 2.46, 0.015), {at: [wx + 0.16, 1.56, wz], ...SIGN_NAVY})
  // Brass border frame & corner stars
  const framePts = boardPts.map(([pz, py]) => [wx + 0.19, py + 0.05, wz - pz])
  framePts.push(framePts[0])
  s.add('brass', tube(framePts, 0.042, {n: 8, steps: 30, closed: true}), {smooth: 40, ...GOLD})

  // Marquee bulbs arching across the top of the High-Score Wall
  for (let i = 0; i <= 10; i++) {
    const t = i / 10
    const bz = wz - 1.25 + t * 2.50
    const by = 2.95 + 0.32 * Math.sin(t * PI)
    s.add('lamp', ball(0.036, 1), {at: [wx + 0.22, by, bz], smooth: 60, ...BULB})
  }
  // Crown golden star at top center
  s.add('lamp', star(0.22, 0.095, 0.04, 5), {at: [wx + 0.22, 3.36, wz], turn: [0, PI / 2, 0], ...NEON_GOLD})

  // Three sculpted chalk-gold alien face icons along the upper half of the High-Score Board!
  const faces = [
    {z: wz + 0.72, y: 2.38, r: 0.24, crown: true},
    {z: wz, y: 2.42, r: 0.22, crown: false},
    {z: wz - 0.72, y: 2.38, r: 0.22, crown: false},
  ]
  for (const f of faces) {
    // Glowing chalk-gold face ring
    s.add('lamp', ring(f.r, 0.022, {n: 16, m: 5}), {at: [wx + 0.21, f.y, f.z], turn: [0, PI / 2, 0], smooth: 45, ...CREAM_TEXT})
    // Eyes & smile arc
    for (const es of [-1, 1]) {
      s.add('lamp', ball(0.032, 1), {at: [wx + 0.22, f.y + 0.05, f.z + es * 0.08], ...NEON_GOLD})
      // Cute antennae
      s.add('lamp', tube([[wx + 0.21, f.y + f.r * 0.85, f.z + es * 0.09], [wx + 0.21, f.y + f.r + 0.14, f.z + es * 0.17]], 0.015, {n: 5}), {...CREAM_TEXT})
    }
    s.add('lamp', ring(0.09, 0.015, {n: 10, m: 4, arc: PI}), {
      at: [wx + 0.21, f.y - 0.04, f.z],
      turn: [0, PI / 2, PI],
      ...CREAM_TEXT,
    })
    if (f.crown) {
      s.add('lamp', star(0.10, 0.045, 0.018, 5), {at: [wx + 0.22, f.y + f.r + 0.16, f.z], turn: [0, PI / 2, 0], ...NEON_GOLD})
    }
  }

  // Horizontal glowing score bars below the faces (abstract pictograms — zero garbled text!)
  for (let row = 0; row < 5; row++) {
    const ry = 1.82 - row * 0.20
    const barW = 0.72 - row * 0.08
    s.add('lamp', star(0.045, 0.02, 0.012, 4), {at: [wx + 0.21, ry, wz + 0.92], turn: [0, PI / 2, 0], ...NEON_GOLD})
    s.add('lamp', block(0.02, 0.045, barW, 0.006), {at: [wx + 0.21, ry, wz + 0.78 - barW / 2], ...CREAM_TEXT})
  }
}

function buildStreetLamp(s) {
  // Tall Midway lamp post standing to the left of the High-Score Board: x = -11.6, z = +1.45
  const px = -11.6
  const pz = 1.45
  s.add('steel', turned([[0.18, 0], [0.16, 0.12], [0.09, 0.35], [0.06, 2.85], [0.10, 2.95]], 10), {
    at: [px, 0, pz],
    smooth: 40,
    ...IRON,
  })
  // Warm glowing lantern housing at top
  s.add('lamp', turned([[0.12, 0], [0.16, 0.24], [0.13, 0.36]], 8), {at: [px, 2.95, pz], smooth: 45, ...BULB})
  s.add('brass', turned([[0.19, 0], [0.12, 0.14], [0.02, 0.24], [0, 0.26]], 8), {at: [px, 3.31, pz], smooth: 35, ...OLD_GOLD})
}

export function build() {
  const s = new Set3('props')
  buildBench(s)
  buildHighScoreWall(s)
  buildStreetLamp(s)
  return {group: s.finish(), tick: () => {}}
}
