// Ornate hanging WINGS sign with raised serif gold slab letters, curled gold frame,
// glossy dark red enamel plaque, glowing red indicator lamp on top, and iron hanging chains.
import {block, slab, tube, ring, turned, ball, PI} from '../../../../style/pbr/kit.mjs'
import {GOLD, IRON, LACQUER, WOOD} from '../looks.mjs'

const RED_LAMP = {a: '#e82218', c: '#ff8a66', k: [1.5]}

/**
 * Add raised 3D serif gold letters spelling "WINGS" built from beveled `slab` outlines,
 * centered at [cx, cy, cz] spanning ~0.92 m wide × 0.28 m tall.
 */
function addWingsLetters(s, cx, cy, cz) {
  const th = 0.038 // raised depth
  const bev = 0.006
  const h = 0.29 // letter height
  const hh = h * 0.5
  const st = 0.044 // bolder stroke thickness
  const foot = 0.024 // serif foot overhang
  const footH = 0.025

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
    s.add('brass', slab(pts, th, bev), {at: [cx, cy, cz], ...GOLD})
  }
  const serif = (x, y, w = st + foot * 2) => {
    s.add('brass', block(w, footH, th, bev), {at: [cx + x, cy + y, cz], ...GOLD})
  }

  // W (center x = -0.37)
  {
    const x = -0.37
    bar(x - 0.11, hh, x - 0.055, -hh, st * 0.92)
    bar(x - 0.055, -hh, x, hh * 0.35, st * 0.85)
    bar(x, hh * 0.35, x + 0.055, -hh, st * 0.85)
    bar(x + 0.055, -hh, x + 0.11, hh, st * 0.92)
    serif(x - 0.11, hh - footH * 0.3, 0.075)
    serif(x + 0.11, hh - footH * 0.3, 0.075)
    serif(x - 0.055, -hh + footH * 0.3, 0.065)
    serif(x + 0.055, -hh + footH * 0.3, 0.065)
  }

  // I (center x = -0.175)
  {
    const x = -0.175
    bar(x, -hh, x, hh, st)
    serif(x, hh - footH * 0.3, 0.088)
    serif(x, -hh + footH * 0.3, 0.088)
  }

  // N (center x = -0.02)
  {
    const x = -0.02
    bar(x - 0.065, -hh, x - 0.065, hh, st * 0.92)
    bar(x - 0.065, hh - 0.01, x + 0.065, -hh + 0.01, st * 0.92)
    bar(x + 0.065, -hh, x + 0.065, hh, st * 0.92)
    serif(x - 0.065, hh - footH * 0.3, 0.078)
    serif(x - 0.065, -hh + footH * 0.3, 0.078)
    serif(x + 0.065, hh - footH * 0.3, 0.078)
    serif(x + 0.065, -hh + footH * 0.3, 0.078)
  }

  // G (center x = 0.175)
  {
    const x = 0.175
    const rx = 0.072, ry = hh
    // C-arc from 42 deg around left to -45 deg
    const pts = []
    for (let i = 0; i <= 8; i++) {
      const a = 0.72 + (i / 8) * (PI * 1.54)
      pts.push([x + Math.cos(a) * rx, Math.sin(a) * ry])
    }
    for (let i = 0; i < pts.length - 1; i++) {
      bar(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], st * 0.92)
    }
    // Horizontal G-bar + vertical drop foot
    bar(x + 0.005, -0.015, x + rx + 0.005, -0.015, st * 0.85)
    bar(x + rx, -0.015, x + rx, -hh + 0.03, st * 0.9)
    serif(x + 0.055, hh - 0.035, 0.055)
    serif(x + rx, -0.015, 0.062)
  }

  // S (center x = 0.365)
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
    serif(x + 0.062, hh - 0.032, 0.054)
    serif(x - 0.065, -hh + 0.032, 0.054)
  }
}

/**
 * Add the hanging WINGS sign at `at` (default [-7.88, 2.64, -10.9], 1.3 wide × 0.6 high)
 * suspended from two iron chains reaching up to `ceilY`.
 */
export function addWingsSign(s, {at = [-7.88, 2.64, -10.9], ceilY = 4.95} = {}) {
  const [x, y, z] = at
  const w = 1.30, h = 0.58

  // 1. Glossy dark red enamel plaque + dark timber back
  s.add('enamel', block(w - 0.08, h - 0.08, 0.045, 0.01), {at: [x, y, z], ...LACQUER})
  s.add('wood', block(w - 0.06, h - 0.06, 0.036, 0.008), {at: [x, y, z - 0.028], along: 'x', ...WOOD})

  // 2. Curled antique gold frame (perimeter rails + arched top crest + 4 corner volute curls)
  const hw = w * 0.5, hh = h * 0.5
  s.add('brass', block(w, 0.048, 0.068, 0.012), {at: [x, y - hh + 0.02, z], ...GOLD})
  s.add('brass', block(w, 0.048, 0.068, 0.012), {at: [x, y + hh - 0.02, z], ...GOLD})
  s.add('brass', block(0.048, h, 0.068, 0.012), {at: [x - hw + 0.02, y, z], ...GOLD})
  s.add('brass', block(0.048, h, 0.068, 0.012), {at: [x + hw - 0.02, y, z], ...GOLD})

  // Corner volute curls & side finials
  for (const sx of [-1, 1]) {
    s.add('brass', ball(0.032, 1), {at: [x + sx * (hw + 0.025), y, z], ...GOLD})
    for (const sy of [-1, 1]) {
      s.add('brass', ring(0.052, 0.015, {n: 10, m: 5, arc: PI * 1.45}), {
        at: [x + sx * (hw - 0.055), y + sy * (hh - 0.055), z + 0.026],
        turn: [0, 0, sx * sy > 0 ? 0.5 : -2.2],
        ...GOLD,
      })
    }
  }

  // 3. Raised serif gold letters: WINGS (the only word in the room!)
  addWingsLetters(s, x, y - 0.01, z + 0.032)

  // 4. Small round red indicator lamp on top center in a turned brass bezel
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
    {at: [x, lampY, z + 0.01], turn: [PI / 2, 0, 0], ...GOLD},
  )
  s.add('lamp', ball(0.068, 2), {at: [x, lampY, z + 0.052], ...RED_LAMP})

  // 5. Iron hanging crossbar + two iron chains rising up to ceiling beam
  const barY = y + hh + 0.16
  s.add('steel', tube([[x - 0.56, barY, z], [x + 0.56, barY, z]], 0.022, {n: 6, steps: 2}), IRON)
  for (const sx of [-0.48, 0.48]) {
    // Vertical brass hanger strut from frame to bar
    s.add('brass', tube([[x + sx, y + hh, z], [x + sx, barY, z]], 0.018, {n: 6, steps: 2}), GOLD)
    s.add('brass', ring(0.036, 0.012, {n: 10, m: 5}), {at: [x + sx, barY + 0.04, z], ...GOLD})
    // Linked iron chain up to ceiling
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
