// Ornate hanging WINGS sign with arched-top dark burgundy enamel plaque (#4a1024),
// curled gold frame, crisp light-gold (wear: 0) raised serif slab letters,
// glowing red indicator lamp centered in the arch, and iron hanging chains.
import {block, slab, tube, ring, turned, ball, PI} from '../../../../style/pbr/kit.mjs'
import {GOLD, IRON, WOOD} from '../looks.mjs'

const RED_LAMP = {a: '#e82218', c: '#ff8a66', k: [1.5]}
const SIGN_PLATE = {a: '#4a1024', b: '#1c050d', wear: 0.12}
const LETTER_GOLD = {...GOLD, a: '#ffd58a', b: '#8a5a1c', c: '#fff0c4', wear: 0}

/**
 * Add raised 3D serif light-gold letters spelling "WINGS" built from beveled `slab` outlines,
 * wear: 0 so edges stay crisp and clean (~2.2 cm raised).
 */
function addWingsLetters(s, cx, cy, cz) {
  const th = 0.022 // ~2 cm raised
  const bev = 0.0035
  const h = 0.28
  const hh = h * 0.5
  const st = 0.044
  const foot = 0.024
  const footH = 0.024

  const bar = (x0, y0, x1, y1, w = st) => {
    const dx = x1 - x0, dy = y1 - y0
    const len = Math.hypot(dx, dy) || 1
    const nx = (-dy / len) * (w * 0.5), ny = (dx / len) * (w * 0.5)
    const pts = [
      [x0 - nx, y0 - ny],
      [x0 + nx, y0 + ny],
      [x1 + nx, y1 + ny],
      [x1 - nx, y1 - ny],
    ]
    s.add('brass', slab(pts, th, bev), {at: [cx, cy, cz], ...LETTER_GOLD})
  }
  const serif = (x, y, w = st + foot * 2) => {
    s.add('brass', block(w, footH, th, bev), {at: [cx + x, cy + y, cz], ...LETTER_GOLD})
  }

  // W
  {
    const x = -0.37
    bar(x - 0.11, hh, x - 0.055, -hh, st * 0.92)
    bar(x - 0.055, -hh, x, hh * 0.35, st * 0.85)
    bar(x, hh * 0.35, x + 0.055, -hh, st * 0.85)
    bar(x + 0.055, -hh, x + 0.11, hh, st * 0.92)
    serif(x - 0.11, hh - footH * 0.3, 0.078)
    serif(x + 0.11, hh - footH * 0.3, 0.078)
    serif(x - 0.055, -hh + footH * 0.3, 0.068)
    serif(x + 0.055, -hh + footH * 0.3, 0.068)
  }

  // I
  {
    const x = -0.175
    bar(x, -hh, x, hh, st)
    serif(x, hh - footH * 0.3, 0.092)
    serif(x, -hh + footH * 0.3, 0.092)
  }

  // N
  {
    const x = -0.02
    bar(x - 0.065, -hh, x - 0.065, hh, st * 0.92)
    bar(x - 0.065, hh - 0.01, x + 0.065, -hh + 0.01, st * 0.92)
    bar(x + 0.065, -hh, x + 0.065, hh, st * 0.92)
    serif(x - 0.065, hh - footH * 0.3, 0.082)
    serif(x - 0.065, -hh + footH * 0.3, 0.082)
    serif(x + 0.065, hh - footH * 0.3, 0.082)
    serif(x + 0.065, -hh + footH * 0.3, 0.082)
  }

  // G
  {
    const x = 0.175
    const rx = 0.072, ry = hh
    const pts = []
    for (let i = 0; i <= 8; i++) {
      const a = 0.72 + (i / 8) * (PI * 1.54)
      pts.push([x + Math.cos(a) * rx, Math.sin(a) * ry])
    }
    for (let i = 0; i < pts.length - 1; i++) {
      bar(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], st * 0.92)
    }
    bar(x + 0.005, -0.015, x + rx + 0.005, -0.015, st * 0.85)
    bar(x + rx, -0.015, x + rx, -hh + 0.03, st * 0.9)
    serif(x + 0.055, hh - 0.035, 0.058)
    serif(x + rx, -0.015, 0.066)
  }

  // S
  {
    const x = 0.365
    const sPts = [
      [x + 0.062, hh - 0.025],
      [x + 0.01, hh],
      [x - 0.055, hh - 0.035],
      [x - 0.058, 0.045],
      [x, 0.0],
      [x + 0.062, -0.048],
      [x + 0.058, -hh + 0.035],
      [x, -hh],
      [x - 0.065, -hh + 0.028],
    ]
    for (let i = 0; i < sPts.length - 1; i++) {
      bar(sPts[i][0], sPts[i][1], sPts[i + 1][0], sPts[i + 1][1], st * 0.92)
    }
    serif(x + 0.062, hh - 0.032, 0.058)
    serif(x - 0.065, -hh + 0.032, 0.058)
  }
}

/** Build the arched-top signboard outline (rectangular body + smooth central crest arch for the red lamp). */
function archedSignOutline(hw, hh, archH = 0.14) {
  return [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [0.24, hh],
    [0.16, hh + archH * 0.72],
    [0.08, hh + archH],
    [-0.08, hh + archH],
    [-0.16, hh + archH * 0.72],
    [-0.24, hh],
    [-hw, hh],
  ]
}

/**
 * Add the hanging WINGS sign at `at` (1.3 wide × 0.6 high) suspended from two iron chains.
 */
export function addWingsSign(s, {at = [-8.02, 2.64, -10.9], ceilY = 4.95} = {}) {
  const [x, y, z] = at
  const hw = 0.65, hh = 0.27

  // 1. Arched-top dark burgundy enamel plaque (#4a1024) proud of the gold outer frame + timber back
  s.add('brass', slab(archedSignOutline(hw, hh, 0.145), 0.056, 0.012), {at: [x, y, z], ...GOLD})
  s.add('enamel', slab(archedSignOutline(hw - 0.048, hh - 0.044, 0.115), 0.048, 0.008), {
    at: [x, y, z + 0.018],
    ...SIGN_PLATE,
  })
  s.add('wood', block(hw * 1.9, hh * 1.85, 0.032, 0.008), {at: [x, y, z - 0.018], along: 'x', ...WOOD})

  // Corner volute curls & side finials
  for (const sx of [-1, 1]) {
    s.add('brass', ball(0.034, 1), {at: [x + sx * (hw + 0.025), y, z + 0.028], ...GOLD})
    for (const sy of [-1, 1]) {
      s.add('brass', ring(0.052, 0.015, {n: 10, m: 5, arc: PI * 1.45}), {
        at: [x + sx * (hw - 0.06), y + sy * (hh - 0.055), z + 0.066],
        turn: [0, 0, sx * sy > 0 ? 0.5 : -2.2],
        ...GOLD,
      })
    }
  }

  // 2. Crisp raised light-gold serif letters: WINGS (~2.2 cm proud of dark plate, wear: 0)
  addWingsLetters(s, x, y - 0.01, z + 0.065)

  // 3. Small round red indicator lamp seated right in the middle of the arched top crest
  const lampY = y + hh + 0.045
  s.add(
    'brass',
    turned(
      [
        [0.0, -0.055],
        [0.095, -0.055],
        [0.105, 0.0],
        [0.092, 0.045],
        [0.068, 0.052],
        [0.0, 0.052],
      ],
      14,
    ),
    {at: [x, lampY, z + 0.032], turn: [PI / 2, 0, 0], ...GOLD},
  )
  s.add('lamp', ball(0.068, 2), {at: [x, lampY, z + 0.074], ...RED_LAMP})

  // 4. Iron hanging crossbar + two iron chains rising up to ceiling beam
  const barY = y + hh + 0.19
  s.add('steel', tube([[x - 0.56, barY, z], [x + 0.56, barY, z]], 0.022, {n: 6, steps: 2}), IRON)
  for (const sx of [-0.48, 0.48]) {
    s.add('brass', tube([[x + sx, y + hh, z], [x + sx, barY, z]], 0.018, {n: 6, steps: 2}), GOLD)
    s.add('brass', ring(0.036, 0.012, {n: 10, m: 5}), {at: [x + sx, barY + 0.04, z], ...GOLD})
    const linkH = 0.085
    const cStart = barY + 0.075
    const links = Math.max(4, Math.round((ceilY - cStart) / linkH))
    for (let i = 0; i < links; i++) {
      const ly = cStart + (i + 0.5) * ((ceilY - cStart) / links)
      s.add('steel', ring(0.024, 0.007, {n: 8, m: 4}), {
        at: [x + sx, ly, z],
        turn: [0, (i % 2) * (PI / 2), 0],
        size: [0.72, 1.35, 0.72],
        ...IRON,
      })
    }
  }
}
