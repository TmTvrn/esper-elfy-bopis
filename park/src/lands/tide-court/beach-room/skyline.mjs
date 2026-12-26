// Iconic park vista across the bay: dark-violet & teal monorail with glowing cyan rings & train, Wonder Wheel Ferris wheel, hot-air balloon, distant cliffs & lake boats.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sheet} from '../../../style/pbr/parts.mjs'
import {BRASS, BRIGHT_GOLD, CORAL_CLOTH, CREAM_CLOTH, LAMP_WARM, LEAF_GREEN, MONO_TEAL, MONO_VIOLET, NEON_CYAN, ROPE_TAN, TREE_RED, WATER_BAY} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('skyline')
  monorail(s)
  wonderWheel(s)
  hotAirBalloon(s)
  distantCliffsAndWaterfall(s)
  lakeBoatsAndBuoys(s)
  return {group: s.finish()}
}

function monorail(s) {
  // Massive foreground-right teal/purple steel support pillar framing the far-right edge (d=5.8, r=5.45)
  const p1 = spot(5.8, 5.45, 0)
  s.add('paintedWood', turned([[0.46, 0], [0.42, 3.8], [0.48, 4.1], [0.42, 5.8]], 12), {at: p1, smooth: 40, ...MONO_TEAL})
  s.add('brass', ring(0.48, 0.08, {n: 16, m: 6}).rotateX(PI / 2), {at: [p1[0], 3.85, p1[2]], smooth: 45, ...BRIGHT_GOLD})
  s.add('rope', tube([spot(5.45, 5.05, 0.42), spot(5.8, 5.45, 0.42), spot(6.15, 5.85, 0.42)], 0.06, {n: 8}), {smooth: 45, ...ROPE_TAN, along: 'uv'})

  // Second tall purple/gold monorail pillar right behind it (d=11.5, r=8.8)
  const p2 = spot(11.5, 8.8, 0)
  s.add('enamel', turned([[0.56, 0], [0.5, 4.6], [0.62, 5.0], [0.52, 6.4]], 12), {at: p2, smooth: 40, ...MONO_VIOLET})
  s.add('lamp', ring(0.58, 0.06, {n: 18, m: 6}).rotateX(PI / 2), {at: [p2[0], 4.65, p2[2]], ...NEON_CYAN})
  s.add('brass', ring(0.64, 0.09, {n: 18, m: 6}).rotateX(PI / 2), {at: [p2[0], 5.15, p2[2]], smooth: 45, ...BRIGHT_GOLD})

  // Third mid-distance monorail pillar out in the bay (d=19.5, r=5.2)
  const p3 = spot(19.5, 5.2, 0)
  s.add('enamel', turned([[0.52, 0], [0.46, 5.2], [0.55, 5.6]], 10), {at: p3, smooth: 40, ...MONO_VIOLET})
  s.add('lamp', ring(0.52, 0.06, {n: 16, m: 6}).rotateX(PI / 2), {at: [p3[0], 4.8, p3[2]], ...NEON_CYAN})

  // Sweeping elevated dark-violet monorail track beam + glowing cyan neon strip!
  const trackPts = [
    spot(10.8, 8.8, 5.45),
    spot(16.0, 5.8, 5.25),
    spot(22.0, 1.5, 5.05),
    spot(27.0, -4.0, 4.85),
    spot(30.0, -10.0, 4.75),
  ]
  s.add('enamel', tube(trackPts, 0.34, {n: 8, steps: 24}), {smooth: 35, ...MONO_VIOLET})
  const neonPts = trackPts.map(([x, y, z]) => [x, y + 0.14, z])
  s.add('lamp', tube(neonPts, 0.08, {n: 6, steps: 24}), {smooth: 45, ...NEON_CYAN})

  // Sleek illuminated monorail train gliding along the upper-right track!
  const tm = frameAt(15.2, 6.0, 5.88, -0.45, 1)
  s.add('enamel', block(3.4, 0.72, 0.85, 0.18).applyMatrix4(tm), {smooth: 45, ...MONO_VIOLET})
  s.add('lamp', block(2.8, 0.28, 0.88, 0.04).translate(0, 0.06, 0).applyMatrix4(tm), {...LAMP_WARM})
}

function wonderWheel(s) {
  // Giant Wonder Wheel Ferris wheel rising on the upper-left horizon (d=24, r=-10.2, y=7.6)
  const m = frameAt(24.0, -10.2, 7.6, 0.38, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  const R = 6.2
  put('enamel', ring(R, 0.24, {n: 32, m: 8}), {smooth: 45, ...MONO_VIOLET})
  put('brass', ring(R * 0.88, 0.15, {n: 32, m: 8}), {smooth: 45, ...BRIGHT_GOLD})
  put('lamp', ball(R * 0.15, 2), {...LAMP_WARM})
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU
    put('brass', tube([[0, 0, 0], [R * cos(a), R * sin(a), 0]], 0.08, {n: 5, straight: true}), {...BRIGHT_GOLD})
    put('lamp', ball(0.38, 1).translate((R + 0.3) * cos(a), (R + 0.3) * sin(a), 0), {...LAMP_WARM})
  }
}

function hotAirBalloon(s) {
  // Striped orange-and-cream hot-air balloon floating in the upper-right sky (d=22, r=4.6, y=8.4)!
  const p = spot(22.0, 4.6, 8.4)
  s.add('cloth', ball(2.25, 3).scale(0.92, 1.15, 0.92), {at: p, smooth: 60, ...CORAL_CLOTH})
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU
    s.add('cloth', ring(2.08, 0.18, {n: 20, m: 6}).scale(0.92, 1.15, 0.92).rotateY(a), {at: p, smooth: 50, ...CREAM_CLOTH})
  }
  // Wicker gondola basket hanging below
  s.add('wood', block(0.85, 0.72, 0.85, 0.06), {at: [p[0], p[1] - 3.35, p[2]], ...BRASS})
  for (const sx of [-0.36, 0.36]) {
    s.add('brass', tube([[p[0] + sx, p[1] - 2.2, p[2]], [p[0] + sx, p[1] - 3.0, p[2]]], 0.025, {n: 5, straight: true}), {...BRASS})
  }
}

function distantCliffsAndWaterfall(s) {
  // Layered sunlit mountain cliffs across the far shore with cascading waterfalls!
  const peaks = [
    [34, -14, 15.0, 10.5, '#7294a4', '#38586c', '#e6f0f8'],
    [36, -1.0, 11.5, 9.5, '#789aa8', '#3c5e72', '#fff0e0'],
    [35, 7.5, 16.5, 10.0, '#8098a8', '#44586c', '#f2dcd0'],
    [34, 17.5, 14.5, 9.5, '#8696a4', '#485468', '#f0d6c4'],
  ]
  for (const [d, r, h, rx, a, b, c] of peaks) {
    s.add('stone', turned([[rx, 0], [rx * 0.65, h * 0.48], [rx * 0.25, h * 0.84], [0, h]], 7), {
      at: spot(d, r, -0.5), smooth: 25, a, b, c, rough: 0.78,
    })
  }
  // Distant sunlit turquoise waterfall ribbons
  for (const [d, r, h] of [[28, -11.5, 7.5], [27, -0.4, 5.5], [29, 7.2, 5.2]]) {
    s.add('water', sheet((u, v) => spot(d, r + u * 1.3, v * h), 4, 8), {
      smooth: 45, a: '#5ae4ec', b: '#1888a8', c: '#ffffff', k: [0.8, 0, 0, 0], rough: 0.14,
    })
  }
}

function lakeBoatsAndBuoys(s) {
  // Little glowing yellow lake boat & floating golden buoys out on the turquoise bay!
  const bm = frameAt(15.2, 4.2, -0.04, 0.2, 1)
  s.add('enamel', turned([[0.35, 0], [0.85, 0.22], [0.92, 0.34], [0, 0.38]], 12).scale(1.4, 1, 0.85).applyMatrix4(bm), {smooth: 45, a: '#f0b828', b: '#8e5c08', c: '#fff088'})
  s.add('lamp', ball(0.45, 2).scale(1.2, 0.75, 0.85).translate(0, 0.44, 0).applyMatrix4(bm), {...LAMP_WARM})
  for (const [d, r] of [[12.6, 3.1], [14.2, 5.4], [18.5, 6.2]]) {
    const bp = spot(d, r, -0.1)
    s.add('brass', turned([[0.28, 0], [0.32, 0.12], [0.16, 0.24]], 10), {at: bp, smooth: 45, ...BRASS})
    s.add('lamp', ball(0.14, 1), {at: [bp[0], bp[1] + 0.38, bp[2]], ...LAMP_WARM})
  }
}
