// Opal Atelier signs — main dark-lacquer JEWELRY sign with gold-leaf letters,
// sunburst crest and opal cabochon, plus the angled overhanging right-hand
// JEWELRY sign with properly oriented gold lettering and dangling crystal drops.
import {Set3, block, turned, slab, ball, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {gem, star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('signs')

  // ── 1. Main Overhead JEWELRY Sign (centered above the 5 niches) ──
  const sx = 2.30
  const sy = 2.31
  const sz = -0.30

  s.add('brass', block(0.075, 0.36, 2.52, 0.02), {
    at: [sx, sy, sz], a: '#eab94c', b: '#825614', wear: 0.14,
  })
  s.add('enamel', block(0.045, 0.29, 2.40, 0.01), {
    at: [sx - 0.028, sy, sz], a: '#1b1730', b: '#0d0a1a',
  })
  s.add('brass', lettering('JEWELRY', 0.20, 0.028, {thick: 0.18, thin: 0.085, gap: 0.12}).geo, {
    at: [sx - 0.056, sy - 0.096, sz], turn: [0, -PI / 2, 0], a: '#fce078', b: '#a8781c', wear: 0.08,
  })

  for (const dz of [-0.96, 0.96]) {
    s.add('brass', star(0.082, 0.022, 0.024, 4), {
      at: [sx - 0.054, sy, sz + dz], turn: [0, -PI / 2, 0], a: '#fae078', b: '#9a6e1c',
    })
  }

  // Arched Sunburst Crest with luminous opal cabochon centered above "JEWELRY"
  const crestY = sy + 0.17
  const archPts = []
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * PI
    archPts.push([Math.cos(a) * 0.44, Math.sin(a) * 0.24])
  }
  s.add('brass', slab(archPts, 0.055, 0.012), {
    at: [sx, crestY, sz], turn: [0, -PI / 2, 0], a: '#e6b64a', b: '#825414',
  })
  s.add('enamel', slab(archPts.map(([x, y]) => [x * 0.88, y * 0.86]), 0.035, 0.008), {
    at: [sx - 0.024, crestY, sz], turn: [0, -PI / 2, 0], a: '#241c3c', b: '#100c1e',
  })
  for (let i = 0; i < 11; i++) {
    const a = -1.25 + (i / 10) * 2.50
    const len = i % 2 === 0 ? 0.30 : 0.21
    const ray = slab([[-0.018, 0], [0.018, 0], [0, len]], 0.026, 0.006)
    s.add('brass', ray, {
      at: [sx - 0.040, crestY + 0.02, sz], turn: [a, -PI / 2, 0], a: '#fce07a', b: '#9e701c',
    })
  }
  s.add('crystal', ball(0.088, 2), {
    at: [sx - 0.048, crestY + 0.02, sz], size: [0.55, 0.85, 1.05], a: '#e6f4ff', b: '#c4a8f0', smooth: 45,
  })

  // ── 2. Right-Hand Angled Overhanging JEWELRY Sign with Dangling Crystal Drops ──
  const rx = 1.66
  const ry = 2.40
  const rz = 1.24
  const ang = -0.58 // yaw around Y
  // Local outward normal (-X rotated by ang around Y):
  const nx = -Math.cos(ang), nz = Math.sin(ang)

  s.add('brass', block(0.09, 0.40, 1.38, 0.022), {
    at: [rx, ry, rz], turn: [0, ang, 0], a: '#eab94c', b: '#825614', wear: 0.14,
  })
  s.add('enamel', block(0.05, 0.32, 1.26, 0.01), {
    at: [rx + nx * 0.032, ry, rz + nz * 0.032], turn: [0, ang, 0], a: '#1b1730', b: '#0d0a1a',
  })
  s.add('brass', lettering('JEWELRY', 0.20, 0.028, {thick: 0.18, thin: 0.085, gap: 0.10}).geo, {
    at: [rx + nx * 0.062, ry - 0.096, rz + nz * 0.062], turn: [0, -PI / 2 + ang, 0], a: '#fce078', b: '#a8781c',
  })

  // Dangling faceted crystal drops along the lower brass edge (sharing 1 crystal mesh via tint!)
  for (let i = -5; i <= 5; i++) {
    const off = i * 0.115
    const dx = rx - Math.sin(ang) * off + nx * 0.02
    const dz = rz + Math.cos(ang) * off + nz * 0.02
    s.add('brass', turned([[0.005, 0], [0.005, 0.055]], 5), {
      at: [dx, ry - 0.24, dz], a: '#e6b84c', b: '#845818',
    })
    s.add('crystal', gem(0.019, 0.030, 0.038, 6), {
      at: [dx, ry - 0.27, dz], a: '#ffffff', b: '#94a8d8', tint: i % 2 === 0 ? '#ffd8e8' : '#b8f0ff',
    })
  }

  return {group: s.finish(), tick: () => {}}
}
