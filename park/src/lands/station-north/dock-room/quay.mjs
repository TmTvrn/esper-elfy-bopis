// The stone quay promenade, beveled masonry, waterfront coping, wet footprints and foreground mooring bollard with coiled rope.
import {Set3, block, turned, tube, rope, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BRASS, BRIGHT_GOLD, DARK_TEAL, FOAM_WHITE, LAMP_WARM, ROPE_TAN, STONE_DARK, STONE_QUAY, TEAL_WOOD, WOOD_BARREL} from './looks.mjs'
import {hash, scatterPetals} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('quay')
  foundation(s)
  pavers(s)
  coping(s)
  bollard(s)
  footprints(s)
  balustrade(s)
  return {group: s.finish()}
}

function foundation(s) {
  // Main stone quay body along z = -12..-4, x = -4..26
  s.add('stone', block(30, 0.9, 8.2, 0.04), {at: [11, -0.4, -8.1], ...STONE_DARK})
  // West foreground landing tongue extending slightly toward camera near x = -2..3.6, z = -4.2..-2.5
  s.add('stone', block(5.8, 0.9, 2.0, 0.04), {at: [0.8, -0.4, -3.4], ...STONE_DARK})
  // Damp mossy waterline plinth along the waterside quay wall
  s.add('moss', block(30, 0.34, 0.16, 0.02), {at: [11, -0.18, -3.98], a: '#24524a', b: '#102826', c: '#54685e', k: [0.35, 0, 0, 0]})
}

function pavers(s) {
  // Crafted individual beveled paving stones across the visible foreground quay
  for (let ix = -2; ix < 18; ix++) {
    for (let iz = 0; iz < 6; iz++) {
      const w = 1.15, d = 1.12
      const x = -1.5 + ix * w + (iz % 2) * 0.45
      const z = -4.55 - iz * d
      const h = 0.055 + 0.008 * (hash(ix * 13 + iz * 7) - 0.5)
      const warm = (ix + iz) % 3 === 0
      s.add('stone', block(w - 0.03, 0.07, d - 0.03, 0.015), {
        at: [x, h - 0.02, z],
        ...(warm ? STONE_QUAY : {a: '#b4a296', b: '#645854', c: '#d4c6ba', k: [0.22, 0, 0, 0], rough: 0.7}),
      })
    }
  }
  // Foreground landing tongue pavers under the camera & bollard
  for (let ix = -1; ix < 4; ix++) {
    for (let iz = 0; iz < 2; iz++) {
      const x = -0.6 + ix * 1.15 + (iz % 2) * 0.35
      const z = -2.95 - iz * 0.95
      s.add('stone', block(1.11, 0.07, 0.91, 0.015), {at: [x, 0.035, z], ...STONE_QUAY})
    }
  }
}

function coping(s) {
  // Stepped stone coping & turquoise-gold waterfront guide band along z = -4.0
  for (let i = 0; i < 24; i++) {
    const x = -1.0 + i * 1.1
    s.add('stone', block(1.06, 0.14, 0.34, 0.02), {at: [x, 0.04, -4.02], ...STONE_QUAY})
  }
  // Continuous turquoise ceramic/enamel guide strip + brass safety edge
  s.add('enamel', block(24, 0.024, 0.16, 0.006), {at: [11, 0.095, -4.16], a: '#1b9e9c', b: '#0d4e54', c: '#48dad2', rough: 0.28})
  s.add('brass', block(24, 0.04, 0.06, 0.01), {at: [11, 0.1, -3.86], ...BRASS})
  // Angled boarding apron lip & twin docking bumpers facing the moored boat
  s.add('stone', block(2.6, 0.12, 0.72, 0.025), {at: [6.4, 0.04, -3.72], turn: [0, 0.25, 0], ...STONE_QUAY})
  s.add('brass', block(2.5, 0.045, 0.07, 0.01), {at: [6.45, 0.09, -3.38], turn: [0, 0.25, 0], ...BRIGHT_GOLD})
  for (const dx of [-0.8, 0.8]) {
    s.add('paintedWood', block(0.42, 0.16, 0.18, 0.03), {at: [6.4 + dx, -0.02, -3.32], turn: [0, 0.25, 0], ...DARK_TEAL})
  }
  // Scattered pink petals on the foreground quay stones
  scatterPetals(s, [
    [0.2, -3.2, 0.075], [0.55, -3.55, 0.065], [1.1, -3.1, 0.07], [1.45, -3.8, 0.06],
    [1.8, -4.3, 0.065], [2.4, -3.9, 0.07], [0.9, -4.6, 0.06], [-0.2, -3.9, 0.07],
    [3.5, -4.3, 0.065], [4.1, -4.6, 0.06],
  ], 0.072, 7)
}

function bollard(s) {
  // Foreground wooden mooring bollard with brass cap and thick coiled rope (bottom-center-left of frame)
  const bx = 2.65, bz = -3.32
  // Chunky weathered timber post
  s.add('wood', turned([
    [0.24, -0.35],
    [0.23, 0.05],
    [0.21, 0.68],
    [0.23, 0.74],
    [0.19, 0.78],
    [0, 0.79],
  ], 12), {at: [bx, 0.05, bz], smooth: 35, ...WOOD_BARREL, along: 'y'})
  // Brass top cap plate & riveted rim
  s.add('brass', turned([
    [0.235, 0.71],
    [0.245, 0.75],
    [0.21, 0.81],
    [0.12, 0.84],
    [0, 0.85],
  ], 14), {at: [bx, 0.05, bz], smooth: 45, ...BRASS})
  // Brass base ring
  s.add('brass', turned([[0.255, 0.05], [0.255, 0.13], [0.22, 0.14]], 14), {at: [bx, 0.05, bz], smooth: 40, ...BRASS})

  // 4 thick coils of twisted rope wrapped snugly around the bollard
  for (let c = 0; c < 4; c++) {
    const pts = []
    const r = 0.275 + (c < 2 ? 0 : (c - 1) * 0.045)
    const yBase = 0.24 + (3 - c) * 0.115
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * TAU
      pts.push([bx + r * cos(a), yBase + 0.015 * sin(a * 2 + c), bz + r * sin(a)])
    }
    s.add('rope', tube(pts, 0.056, {n: 8, closed: true}), {smooth: 45, ...ROPE_TAN, along: 'uv'})
  }
  // Extra loose rope coil lying on the quay beside the bollard + trailing line toward the left
  const trail = [
    [bx - 0.24, 0.12, bz + 0.18],
    [bx - 0.55, 0.095, bz + 0.08],
    [bx - 0.92, 0.095, bz - 0.12],
    [bx - 1.28, 0.095, bz - 0.04],
    [bx - 1.62, 0.095, bz - 0.22],
  ]
  s.add('rope', tube(trail, 0.046, {n: 8}), {smooth: 45, ...ROPE_TAN, along: 'uv'})
}

function footprints(s) {
  // Subtle wet dark footprints leading from the boat boarding edge toward the dock worker and steps
  const steps = [
    [5.6, -4.15, 0.4], [5.1, -4.45, 0.5], [4.55, -4.65, 0.45],
    [4.0, -4.9, 0.55], [3.45, -5.15, 0.5], [2.95, -5.45, 0.4],
  ]
  steps.forEach(([x, z, yaw], i) => {
    const side = i % 2 ? 0.1 : -0.1
    s.add('resin', ball(0.085, 1).scale(1.45, 0.06, 0.72).rotateY(yaw), {
      at: [x, 0.082, z + side],
      a: '#384e58', b: '#1b2c36', c: '#6aa4b2', k: [0.3, 0, 0, 0], rough: 0.12,
    })
  })
}

function balustrade(s) {
  // Low stone terrace curb & warm post lanterns along the back-left edge of the quay (z = -10.8)
  s.add('stone', block(24, 0.68, 0.42, 0.03), {at: [8, 0.36, -10.9], ...STONE_QUAY})
  for (const x of [-0.5, 2.8, 6.4, 10.2, 14.5]) {
    s.add('stone', block(0.48, 0.86, 0.48, 0.03), {at: [x, 0.45, -10.9], ...STONE_DARK})
    s.add('brass', turned([[0.05, 0], [0.045, 0.58], [0.1, 0.66], [0.06, 0.72]], 8), {at: [x, 0.88, -10.9], smooth: 40, ...BRASS})
    s.add('lamp', turned([[0.08, 0], [0.15, 0.12], [0.14, 0.28], [0.04, 0.36], [0, 0.38]], 6), {at: [x, 1.56, -10.9], ...LAMP_WARM})
    s.add('brass', turned([[0.16, 0], [0.08, 0.1], [0, 0.16]], 6), {at: [x, 1.9, -10.9], smooth: 35, ...BRASS})
  }
}
