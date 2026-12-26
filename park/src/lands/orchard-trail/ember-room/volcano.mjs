// Centerpiece Ember Peak volcano (Round 3): deep obsidian-charcoal hexagonal basalt columns,
// rich molten orange-gold lava rivers & pools, radiant amber crystal crown, luminous pink smoke,
// prominent turquoise/violet crystal clusters, and 3 marshmallow roasting forks.
import {Set3, block, turned, tube, ball, warp} from '../../../style/pbr/kit.mjs'
import {gem} from '../../../style/pbr/parts.mjs'
import {pt, FACE_YAW} from './frame.mjs'

export const ready = true

export function build() {
  const s = new Set3('volcano')
  const VR = -0.18
  const VD = 4.35

  // === CORE DEEP CHARCOAL-OBSIDIAN VOLCANO CONE ===
  s.add('stone', turned([
    [1.60, 0.0],
    [1.48, 0.40],
    [1.22, 1.05],
    [0.94, 1.75],
    [0.68, 2.38],
    [0.52, 2.82],
    [0.42, 2.88],
    [0.36, 2.60],
  ], 10), {
    at: pt(VR, 0, VD),
    turn: [0, FACE_YAW + 0.15, 0],
    a: '#241a29',
    b: '#110b17',
    c: '#36273d',
    wear: 0.25,
  })

  // === LAYERED DARK OBSIDIAN HEXAGONAL BASALT COLUMNS ===
  const cols = [
    [-1.12, -0.42, 0.95, 0.24, 0.22, 0.10, '#291e30'],
    [-0.96, -0.68, 1.48, 0.24, 0.18, 0.14, '#211726'],
    [-0.72, -0.82, 1.88, 0.23, 0.15, 0.15, '#2b2033'],
    [-0.44, -0.86, 2.15, 0.22, 0.10, 0.16, '#231929'],
    [-0.86, -0.22, 2.05, 0.25, 0.20, 0.05, '#271c2d'],
    [-0.64, -0.45, 2.45, 0.24, 0.16, 0.08, '#2d2136'],
    [-0.42, -0.52, 2.72, 0.22, 0.12, 0.10, '#211726'],
    [-0.16, -0.54, 2.76, 0.22, 0.04, 0.10, '#291e30'],
    [0.24, -0.34, 2.62, 0.23, -0.06, 0.06, '#211726'],
    [0.54, -0.26, 2.32, 0.24, -0.14, 0.05, '#2a1f32'],
    [0.82, -0.08, 1.85, 0.25, -0.18, 0.02, '#221828'],
    [1.02, 0.18, 1.38, 0.26, -0.20, -0.04, '#291e30'],
    [-1.18, 0.08, 1.32, 0.26, 0.22, -0.02, '#221828'],
    [-0.92, 0.45, 1.72, 0.26, 0.18, -0.10, '#291e30'],
    [-0.35, 0.72, 2.22, 0.28, 0.08, -0.16, '#211726'],
    [0.35, 0.70, 2.12, 0.28, -0.08, -0.16, '#291e30'],
  ]
  for (const [dr, dd, h, rad, tr, td, col] of cols) {
    s.add('stone', turned([[rad, 0], [rad * 0.94, h - 0.05], [rad * 0.80, h], [0, h]], 6), {
      at: pt(VR + dr, 0, VD + dd),
      turn: [td, FACE_YAW, tr],
      a: col,
      b: '#1a1221',
      c: '#634f6b',
      wear: 0.32,
    })
  }

  // === RICH MOLTEN ORANGE-GOLD LAVA STREAMS & POOLS ===
  const lavaStreams = [
    [
      pt(VR - 0.26, 2.78, VD - 0.58),
      pt(VR - 0.42, 2.22, VD - 0.78),
      pt(VR - 0.56, 1.58, VD - 0.94),
      pt(VR - 0.70, 0.92, VD - 1.08),
      pt(VR - 0.82, 0.28, VD - 1.20),
      pt(VR - 0.88, 0.06, VD - 1.26),
    ],
    [
      pt(VR - 0.06, 2.74, VD - 0.64),
      pt(VR - 0.16, 2.08, VD - 0.84),
      pt(VR - 0.22, 1.38, VD - 1.00),
      pt(VR - 0.28, 0.68, VD - 1.10),
      pt(VR - 0.30, 0.08, VD - 1.16),
    ],
    [
      pt(VR - 0.48, 2.72, VD - 0.46),
      pt(VR - 0.78, 2.04, VD - 0.68),
      pt(VR - 0.98, 1.32, VD - 0.86),
    ],
  ]
  for (let i = 0; i < lavaStreams.length; i++) {
    const r = i === 0 ? 0.068 : i === 1 ? 0.052 : 0.040
    s.add('lamp', tube(lavaStreams[i], r, {n: 6, steps: 18}), {
      a: '#ff5e0e',
      k: [1.55],
      smooth: 35,
    })
    if (i < 2) {
      s.add('lamp', tube(lavaStreams[i], r * 0.42, {n: 5, steps: 14}), {
        a: '#ffd854',
        k: [1.95],
        smooth: 35,
      })
    }
  }
  const pools = [
    [VR - 0.88, 0.05, VD - 1.26, 0.38],
    [VR - 0.30, 0.05, VD - 1.16, 0.32],
  ]
  for (const [pr, py, pd, rad] of pools) {
    s.add('lamp', turned([[rad, 0], [rad * 0.95, 0.036], [0, 0.042]], 12), {
      at: pt(pr, py, pd),
      a: '#ff6a14',
      k: [1.65],
      smooth: 36,
    })
    s.add('lamp', turned([[rad * 0.54, 0], [rad * 0.50, 0.048], [0, 0.052]], 10), {
      at: pt(pr, py, pd),
      a: '#ffe266',
      k: [2.05],
      smooth: 36,
    })
  }

  // === RADIANT GOLDEN-AMBER CRYSTAL CROWN AT CALDERA ===
  s.add('lamp', turned([[0.50, 0], [0.46, 0.14], [0, 0.18]], 10), {
    at: pt(VR, 2.78, VD),
    a: '#ff7d1a',
    k: [1.9],
  })
  const crown = [
    [0.00, -0.04, 0.17, 1.02, 0.05, 0.00, '#ffd854'],
    [-0.24, -0.16, 0.15, 0.92, 0.25, 0.34, '#ff9c28'],
    [0.24, -0.14, 0.15, 0.95, 0.22, -0.36, '#ffd854'],
    [-0.42, -0.06, 0.13, 0.76, 0.10, 0.58, '#ff6d1c'],
    [0.42, -0.04, 0.13, 0.78, 0.08, -0.60, '#ff8c24'],
    [-0.14, 0.18, 0.14, 0.82, -0.28, 0.20, '#ff9c28'],
    [0.16, 0.20, 0.14, 0.80, -0.26, -0.24, '#ff6d1c'],
    [-0.52, -0.18, 0.11, 0.62, 0.30, 0.78, '#ff5c16'],
    [0.52, -0.18, 0.11, 0.64, 0.28, -0.78, '#ffae34'],
  ]
  for (const [dr, dd, rad, h, rx, rz, col] of crown) {
    s.add('lamp', gem(rad, h * 0.72, h * 0.28, 6, h * 0.10), {
      at: pt(VR + dr, 3.04, VD + dd),
      turn: [rx, FACE_YAW, rz],
      a: col,
      k: [1.25],
    })
  }

  // === SCULPTED RISING PINK-CORAL SMOKE PLUME WITH INNER GLOW ===
  const puffs = [
    [-0.08, 3.60, -0.02, 0.26, '#ff8e66'],
    [-0.14, 3.92, -0.04, 0.34, '#eb6e78'],
    [0.02, 4.24, 0.00, 0.42, '#dc6488'],
    [0.18, 4.58, 0.04, 0.48, '#c95e96'],
    [-0.08, 4.74, 0.08, 0.42, '#b8589a'],
    [0.26, 4.98, 0.10, 0.50, '#c25e9c'],
  ]
  for (const [dr, py, dd, rad, col] of puffs) {
    const g = warp(ball(rad, 2), (x, y, z) => [x * 1.15, y * 0.88, z])
    s.add('lamp', g, {at: pt(VR + dr, py, VD + dd), a: col, k: [0.60], smooth: 44})
  }

  // === TURQUOISE & VIOLET CRYSTAL CLUSTERS PROTRUDING BOLDLY ON SIDE LEDGES ===
  const clusters = [
    {dr: 0.16, y: 2.38, dd: -0.78, shelf: true, col: '#45f0df', col2: '#2bc4c9', s: 1.05},
    {dr: -0.98, y: 1.72, dd: -0.92, shelf: true, col: '#4bf2e2', col2: '#2bc4c9', s: 0.96},
    {dr: -0.64, y: 1.40, dd: -1.10, shelf: false, col: '#4bf2e2', col2: '#2ec4cc', s: 0.90},
    {dr: -1.10, y: 1.12, dd: -1.02, shelf: false, col: '#df78ff', col2: '#a448d9', s: 0.98},
  ]
  for (const cl of clusters) {
    if (cl.shelf) {
      s.add('stone', block(0.58 * cl.s, 0.12, 0.34 * cl.s, 0.03), {
        at: pt(VR + cl.dr, cl.y - 0.04, VD + cl.dd),
        turn: [0, FACE_YAW, 0.06],
        a: '#7a2e63',
        b: '#4c1a40',
        wear: 0.25,
      })
    }
    const shards = [
      [0.00, 0.28, 0.075, 0.05, 0.05, cl.col],
      [-0.10, 0.22, 0.060, 0.10, 0.40, cl.col2],
      [0.11, 0.23, 0.060, -0.06, -0.38, cl.col],
    ]
    for (const [sr, sh, srad, rx, rz, col] of shards) {
      s.add('lamp', gem(srad * cl.s, sh * cl.s, sh * 0.35 * cl.s, 5), {
        at: pt(VR + cl.dr + sr * cl.s, cl.y + sh * 0.48 * cl.s, VD + cl.dd),
        turn: [rx, FACE_YAW, rz],
        a: col,
        k: [0.95],
      })
    }
  }

  // === THREE ROASTING FORKS WITH TOASTED MARSHMALLOW SNACKS OVER THE LAVA POOL ===
  const forks = [
    [-1.22, 0.46, -1.32, 0.18],
    [-0.98, 0.44, -1.42, 0.12],
    [-0.66, 0.44, -1.36, 0.08],
  ]
  for (const [fr, fy, fd, lean] of forks) {
    s.add('brass', turned([[0.058, 0], [0.038, 0.06], [0.024, fy], [0.042, fy + 0.02], [0, fy + 0.03]], 8), {
      at: pt(VR + fr, 0.04, VD + fd),
      a: '#c9883e',
      wear: 0.35,
      smooth: 35,
    })
    const rodPts = [
      pt(VR + fr - 0.16, fy - 0.10, VD + fd - 0.12),
      pt(VR + fr + 0.02, fy + 0.04, VD + fd + 0.02),
      pt(VR + fr + 0.24, fy + 0.18, VD + fd + 0.12),
    ]
    s.add('steel', tube(rodPts, 0.015, {n: 6, steps: 8}), {a: '#c4cdd9', wear: 0.3, smooth: 35})
    s.add('ivory', turned([[0.068, -0.070], [0.074, 0], [0.068, 0.070], [0, 0.078]], 10), {
      at: pt(VR + fr + 0.25, fy + 0.19, VD + fd + 0.13),
      turn: [0.3, FACE_YAW, -0.7 + lean],
      a: '#fff2d4',
      b: '#cf7d38',
      wear: 0.45,
      smooth: 40,
    })
  }

  return {group: s.finish(), tick: () => {}}
}
