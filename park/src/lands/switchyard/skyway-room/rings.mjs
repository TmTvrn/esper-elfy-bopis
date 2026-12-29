// Suspended glowing hexagonal neon rings (orange left-center, cyan right-center) hanging from the ceiling.
import {Set3, tube, PI, TAU} from '../../../style/pbr/kit.mjs'

export const ready = true

export function build() {
  const s = new Set3('rings')
  const steel = {a: '#485268', b: '#1c2230', c: '#7a88a6', rough: 0.4, wear: 0.35}

  const hexRing = (center, rx, ry, tiltY, colA, colB, colC) => {
    const pts = []
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + PI / 6
      const lx = Math.cos(a) * rx
      const ly = Math.sin(a) * ry
      const px = center[0] + lx * Math.cos(tiltY)
      const pz = center[2] - lx * Math.sin(tiltY)
      pts.push([px, center[1] + ly, pz])
    }
    pts.push(pts[0])

    // Glowing neon tube hexagon
    s.add('lamp', tube(pts, 0.068, {n: 10, steps: 6, straight: true, closed: true}), {
      smooth: 45,
      a: colA,
      b: colB,
      c: colC,
      k: [2.0],
    })
    // Thin suspension rods up to ceiling
    for (const i of [1, 2]) {
      const p = pts[i]
      s.add('steel', tube([[p[0], p[1] + 0.05, p[2]], [p[0], 5.45, p[2]]], 0.016, {n: 6, straight: true}), {smooth: 40, ...steel})
    }
  }

  // Left-center orange neon hexagonal ring
  hexRing([-1.85, 4.02, -6.55], 0.72, 0.48, 0.25, '#ff8e1e', '#c04408', '#fff0a8')
  // Right-center cyan neon hexagonal ring
  hexRing([-0.15, 3.98, -6.55], 0.82, 0.54, 0.18, '#2ce6ff', '#0c88c4', '#dcffff')

  return {group: s.finish(), tick: () => {}}
}
