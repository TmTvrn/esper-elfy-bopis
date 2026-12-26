// Striped rose-and-violet tent ceiling, left puzzle-piece wall with missing tile, back game shelves, clock, display pawns and side paneling.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sheet} from '../../../style/pbr/parts.mjs'
import {BRASS, BRIGHT_GOLD, CARD_CREAM, DIE_AMBER, DIE_LIME, DIE_MAGENTA, DIE_TEAL, DIE_VIOLET, ENAMEL_NAVY, LAMP_SOFT, LAMP_WARM, PAWN_LIME, TENT_ROSE, TENT_VIOLET, VELVET_PURPLE, VELVET_RED, WOOD_DARK, WOOD_WARM} from './looks.mjs'
import {giantDie, pawn, pottedPlant} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('room')
  tentCeiling(s)
  puzzleWall(s)
  backWall(s)
  sideWalls(s)
  pottedPlant(s, [-3.32, 0.48, -2.52], 1.12)
  pottedPlant(s, [-2.55, 0.02, -5.85], 0.92)
  pottedPlant(s, [0.35, 0.02, -4.95], 0.85)
  return {group: s.finish()}
}

function tentCeiling(s) {
  // Inner circus/club striped tent ceiling radiating from the chandelier hub [-0.2, 5.15, -7.2] (well above the card arch!)
  const hx = -0.2, hy = 5.15, hz = -7.2
  const stripes = 18
  for (let i = 0; i < stripes; i++) {
    const a0 = (i / stripes) * TAU
    const a1 = ((i + 1) / stripes) * TAU
    const g = sheet((u, v) => {
      const a = a0 + (a1 - a0) * u
      const r = v * 5.6
      const sag = 0.24 * sin(v * PI)
      return [hx + r * cos(a), hy - v * 0.92 - sag, hz + r * sin(a)]
    }, 3, 8)
    s.add('cloth', g, {side: 'both', smooth: 50, ...(i % 2 === 0 ? TENT_ROSE : TENT_VIOLET)})
  }
  // Ornate brass rosette hub at the tent apex
  s.add('brass', turned([[0.36, 0], [0.28, -0.08], [0.14, -0.14], [0, -0.16]], 14), {at: [hx, hy + 0.02, hz], smooth: 45, ...BRIGHT_GOLD})
  // Front sloped tent stripes high above the dice arch (y = 5.45 .. 4.95 so all 9 cards shine unobstructed!)
  for (let i = 0; i < 12; i++) {
    const x0 = -5.4 + i * 0.9, x1 = x0 + 0.9
    const g = sheet((u, v) => [x0 + (x1 - x0) * u, 5.55 - v * 0.55 - 0.1 * sin(v * PI), -0.4 - v * 3.5], 2, 5)
    s.add('cloth', g, {side: 'both', smooth: 45, ...(i % 2 === 0 ? TENT_ROSE : TENT_VIOLET)})
  }
  // Warm string-light bulbs festooned across the tent ceiling & arch eaves
  const bulbLines = [
    [[-3.6, 3.85, -4.5], [-1.9, 3.45, -5.6], [-0.2, 3.6, -6.2], [1.6, 3.45, -5.6], [3.5, 3.85, -4.5]],
    [[-3.8, 4.75, -1.6], [-2.0, 4.55, -2.0], [2.0, 4.55, -2.0], [3.8, 4.75, -1.6]],
  ]
  for (const pts of bulbLines) {
    s.add('brass', tube(pts, 0.012, {n: 4}), {...BRASS})
    for (let k = 0; k < pts.length - 1; k++) {
      for (let j = 0; j < 4; j++) {
        const t = j / 4
        const p = [0, 1, 2].map(d => pts[k][d] + (pts[k + 1][d] - pts[k][d]) * t)
        s.add('lamp', ball(0.048, 1), {at: [p[0], p[1] - 0.05, p[2]], ...LAMP_WARM})
      }
    }
  }
}

function puzzleWall(s) {
  // Left wall of chunky beveled interlocking puzzle pieces in purple, magenta, orange, gold & teal — with ONE missing piece!
  const wx = -3.72
  s.add('wood', block(0.16, 4.6, 6.8, 0.02), {at: [wx - 0.12, 2.25, -7.8], ...WOOD_DARK})
  const S = 0.68
  const palette = [
    {a: '#6e34b4', b: '#2c1058', c: '#a46ce8', rough: 0.42}, // purple
    {a: '#c8287c', b: '#540c36', c: '#ff70bc', rough: 0.42}, // magenta
    {a: '#e87822', b: '#682c08', c: '#ffc064', rough: 0.42}, // orange
    {a: '#24949c', b: '#0d424a', c: '#66d6d8', rough: 0.42}, // teal
  ]
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 8; col++) {
      // Leave ONE dark missing piece right in the middle (row 2, col 3)
      if (row === 2 && col === 3) continue
      const y = 0.62 + row * S
      const z = -5.2 - col * S
      const depth = (row + col) % 2 ? 0.12 : 0.08
      const look = row === 0 ? palette[3] : col > 4 ? palette[2] : row >= 3 ? palette[0] : palette[(row + col) % 3]
      s.add('paintedWood', block(depth, S * 0.94, S * 0.94, 0.025), {at: [wx + depth / 2, y, z], smooth: 25, ...look})
      // Interlocking circular puzzle tabs
      if (col < 7 && !(row === 2 && col === 2)) {
        s.add('paintedWood', turned([[0.12, 0], [0.12, depth]], 10).rotateZ(-PI / 2), {at: [wx, y, z - S * 0.48], smooth: 35, ...look})
      }
      if (row < 4 && !(row === 1 && col === 3)) {
        s.add('paintedWood', turned([[0.12, 0], [0.12, depth]], 10).rotateZ(-PI / 2), {at: [wx, y + S * 0.48, z], smooth: 35, ...look})
      }
    }
  }
}

function backWall(s) {
  // Back wall with dark wood shelves packed with colorful board-game boxes, big round clock, giant pawns & tilted dice
  const bz = -11.4
  s.add('wood', block(10.5, 5.2, 0.24, 0.03), {at: [0, 2.5, bz - 0.15], ...WOOD_DARK})
  // Bookcase frame & 4 shelves
  s.add('wood', block(6.4, 2.1, 0.45, 0.03), {at: [0, 1.05, bz + 0.15], ...WOOD_WARM})
  for (const sy of [0.5, 1.05, 1.58, 2.12]) {
    s.add('wood', block(6.5, 0.08, 0.54, 0.015), {at: [0, sy, bz + 0.22], ...WOOD_DARK})
  }
  // Colorful board-game boxes packed onto the shelves
  const boxColors = ['#e84a38', '#3898dc', '#f0b828', '#58b848', '#a848cc', '#f07428', '#28b8b0']
  for (let row = 0; row < 3; row++) {
    const sy = 0.72 + row * 0.54
    for (let i = 0; i < 18; i++) {
      const bx = -2.85 + i * 0.33
      const h = 0.32 + 0.08 * ((i * 5 + row * 3) % 3)
      const col = boxColors[(i * 3 + row * 2) % boxColors.length]
      s.add('enamel', block(0.26, h, 0.28, 0.015), {at: [bx, sy, bz + 0.28], a: col, b: '#1e1028', c: '#ffffff', rough: 0.42})
    }
  }
  // Giant decorative pawns sitting atop the back shelves
  pawn(s, [-1.55, 2.16, bz + 0.25], 1.15, 'ceramic', {a: '#3884c8', b: '#163c68', c: '#88ccff', rough: 0.25})
  pawn(s, [-0.65, 2.16, bz + 0.25], 1.32, 'ceramic', {a: '#e8a828', b: '#6e4408', c: '#ffe888', rough: 0.24})
  pawn(s, [0.22, 2.16, bz + 0.25], 1.1, 'ceramic', PAWN_LIME)
  // Two floating/mounted decorative tilted dice on the back wall
  giantDie(s, [0.95, 2.58, bz + 0.25], 0.48, 'paintedWood', DIE_VIOLET, {yaw: 0.15, roll: 0.78, front: 5, side: 3, top: 2})
  giantDie(s, [0.45, 2.18, bz + 0.45], 0.42, 'paintedWood', DIE_AMBER, {yaw: -0.2, roll: 0.78, front: 4, side: 2, top: 1})

  // Large round brass clock on the back-left wall
  const cx = -2.65, cy = 2.65, cz = bz + 0.12
  s.add('brass', ring(0.44, 0.06, {n: 24, m: 8}), {at: [cx, cy, cz], smooth: 45, ...BRIGHT_GOLD})
  s.add('lamp', turned([[0.4, 0], [0.4, 0.03], [0, 0.032]], 24).rotateX(PI / 2), {at: [cx, cy, cz - 0.02], a: '#ffe8b8', b: '#c2985c', c: '#fff8e0', k: [1.3, 0, 0, 0]})
  s.add('enamel', block(0.036, 0.25, 0.02, 0.004), {at: [cx, cy + 0.09, cz + 0.025], ...ENAMEL_NAVY})
  s.add('enamel', block(0.19, 0.03, 0.02, 0.004), {at: [cx + 0.07, cy, cz + 0.025], ...ENAMEL_NAVY})
}

function sideWalls(s) {
  // Rich dark wood club paneling, wainscoting & glowing brass wall sconces on left & right foreground walls
  for (const side of [-1, 1]) {
    const x = side * 4.35
    s.add('wood', block(0.28, 4.8, 12, 0.03), {at: [x, 2.4, -6.2], ...WOOD_DARK})
    s.add('wood', block(0.45, 0.9, 5.2, 0.03), {at: [x - side * 0.25, 0.45, -2.5], ...WOOD_WARM})
    // Decorative brass pilasters & warm wall lantern sconces
    for (const z of [-2.4, -4.6]) {
      s.add('wood', block(0.28, 4.4, 0.34, 0.03), {at: [x - side * 0.14, 2.2, z], ...WOOD_WARM})
      s.add('brass', block(0.32, 0.12, 0.38, 0.015), {at: [x - side * 0.14, 3.3, z], ...BRASS})
    }
    // Glowing wall sconce
    const sz = side < 0 ? -2.2 : -3.4
    const sy = side < 0 ? 3.2 : 2.55
    s.add('brass', tube([[x - side * 0.15, sy, sz], [x - side * 0.45, sy, sz], [x - side * 0.45, sy - 0.12, sz]], 0.025, {n: 6}), {...BRASS})
    s.add('lamp', turned([[0.12, -0.18], [0.18, 0], [0.14, 0.18], [0, 0.24]], 8), {at: [x - side * 0.45, sy - 0.26, sz], ...LAMP_WARM})
  }
}
