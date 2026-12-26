// Attic Great Lamps — (1) Giant Sleeping Moon Lamp (warm golden sewn crescent
// resting on 5 lavender-cream clouds with proud sleeping eyelashes, smile,
// rosy cheek & 7 hanging crystal drops), (2) Giant Open Blossom Lamp (downward-
// cupping coral-crimson & honey-amber lantern petals cradling a glowing heart,
// 9 hanging stamen lanterns, green leafy calyx cap), and (3) Delicate Pleated
// Origami Lantern Festoon arching overhead on a dark-brass cord with tassels.
import {Set3, turned, slab, tube, ball, leaf, PI, TAU} from '../../../style/pbr/kit.mjs'
import {gem} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('lamps')

  // ── 1. GIANT SLEEPING MOON GREAT LAMP (left-center overhead, framing Opal Portal cleanly) ──
  const mx = -2.35, my = 3.25, mz = 1.10, mYaw = 0.26
  const mLocal = (lx, ly, lz) => [
    mx + Math.cos(mYaw) * lx + Math.sin(mYaw) * lz,
    my + ly,
    mz - Math.sin(mYaw) * lx + Math.cos(mYaw) * lz,
  ]

  // Sculpted glowing golden crescent moon body
  const moonPts = []
  const R = 0.88
  for (let i = 0; i <= 14; i++) {
    const a = -2.25 + (i / 14) * 4.05
    moonPts.push([Math.cos(a) * R, Math.sin(a) * R])
  }
  const innerPts = [
    [-0.16, 0.72], [0.16, 0.52], [0.30, 0.25], [0.32, -0.02],
    [0.22, -0.32], [-0.02, -0.54], [-0.38, -0.60],
  ]
  for (const pt of innerPts) moonPts.push(pt)

  s.add('lamp', slab(moonPts, 0.28, 0.055), {
    at: [mx, my, mz], turn: [0, mYaw, 0], a: '#f4c868',
  })
  // Sewn brass outer rib seam tracing the crescent spine
  const seamPts = Array.from({length: 13}, (_, i) => {
    const a = -2.15 + (i / 12) * 3.85
    return mLocal(Math.cos(a) * (R + 0.02), Math.sin(a) * (R + 0.02), 0)
  })
  s.add('brass', tube(seamPts, 0.026, {n: 6, steps: 16}), {a: '#e8b648', b: '#825614', smooth: 40})

  // Proudly sculpted sleeping closed-eye arc, 3 eyelashes, peaceful smile & rosy cheek on FRONT face (+z = 0.292, proud of slab z=0..0.28)
  const fz = 0.292
  s.add('wood', tube([
    mLocal(0.42, 0.18, fz),
    mLocal(0.55, 0.09, fz + 0.010),
    mLocal(0.68, 0.16, fz),
  ], 0.024, {n: 6, steps: 8}), {a: '#3a184e', b: '#1a0826', smooth: 40})
  // Three delicate downward sleeping eyelashes
  for (const [ex, ey, dx, dy] of [[0.46, 0.13, -0.05, -0.07], [0.55, 0.09, 0.00, -0.09], [0.64, 0.12, 0.05, -0.07]]) {
    s.add('wood', tube([mLocal(ex, ey, fz + 0.006), mLocal(ex + dx, ey + dy, fz + 0.006)], 0.014, {n: 5, steps: 3}), {
      a: '#3a184e', b: '#1a0826',
    })
  }
  // Peaceful curved smile
  s.add('wood', tube([
    mLocal(0.40, -0.17, fz),
    mLocal(0.51, -0.25, fz + 0.010),
    mLocal(0.62, -0.16, fz),
  ], 0.020, {n: 6, steps: 8}), {a: '#7c2448', b: '#3c0e22', smooth: 40})
  // Warm rosy blush cheek
  s.add('cloth', ball(0.095, 1), {
    at: mLocal(0.60, -0.04, fz - 0.012), size: [1.18, 0.72, 0.35], a: '#ff7478', b: '#c43e50', smooth: 40,
  })

  // Pillow of 5 plump lavender-cream felt clouds cradling the base of the moon
  const clouds = [
    [-0.54, -0.86, 0.08, 0.28], [-0.16, -0.96, -0.06, 0.36],
    [0.24, -0.90, 0.06, 0.31], [0.54, -0.94, -0.04, 0.23], [-0.80, -0.92, -0.04, 0.21],
  ]
  for (const [cx, cy, cz, r] of clouds) {
    s.add('cloth', ball(r, 1), {
      at: mLocal(cx, cy, cz), size: [1.20, 0.72, 0.88],
      a: '#ffffff', b: '#7a62b4', tint: '#ece0ff', smooth: 45,
    })
  }
  // Seven hanging faceted crystal drops dangling beneath the moon on gold threads
  for (let i = 0; i < 7; i++) {
    const dx = -0.56 + i * 0.19
    const len = 0.28 + (i % 3) * 0.20
    const p = mLocal(dx, -0.98 - len, 0)
    s.add('brass', turned([[0.007, 0], [0.007, len]], 5), {at: p, a: '#ecc054'})
    s.add('crystal', gem(0.055 + 0.018 * (i % 2), 0.10, 0.10, 6), {
      at: [p[0], p[1] - 0.03, p[2]], a: '#ffffff', b: '#6878a8', tint: i % 2 === 0 ? '#9fe6ff' : '#fff2c8',
    })
  }
  // Golden suspension cords rising cleanly from upper crescent spine to the attic rafters
  for (const [dx, dy] of [[0.06, 0.80], [0.54, 0.64]]) {
    s.add('brass', turned([[0.012, 0], [0.012, 1.55]], 5), {at: mLocal(dx, dy, 0), a: '#e6b84c'})
  }

  // ── 2. GIANT OPEN BLOSSOM GREAT LAMP (right-center overhead, downward-cupping chandelier blossom) ──
  const bx = 2.30, by = 3.35, bz = 1.00
  // Glowing warm golden frosted glass heart nestled inside the downward-cupping petals
  s.add('lamp', ball(0.28, 2), {at: [bx, by - 0.12, bz], a: '#ffdf88', smooth: 45})
  // 8 lush outer crimson-coral sculptural petals sweeping OUTWARD & DOWNWARD around the heart
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU
    s.add('cloth', leaf(1.06, 0.40, 0.42, 6), {
      at: [bx + Math.cos(a) * 0.14, by + 0.24, bz + Math.sin(a) * 0.14],
      turn: [2.15, -a + PI / 2, 0],
      a: '#ffffff', b: '#8c1c42', tint: i % 2 === 0 ? '#e44874' : '#f2785c', smooth: 40,
    })
  }
  // 6 inner honey-amber glowing petals cupping closer around the glowing core
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) / 6) * TAU
    s.add('lamp', leaf(0.74, 0.28, 0.32, 5), {
      at: [bx + Math.cos(a) * 0.10, by + 0.16, bz + Math.sin(a) * 0.10],
      turn: [2.42, -a + PI / 2, 0],
      a: '#ffffff', tint: i % 2 === 0 ? '#ffbc54' : '#ff9442', smooth: 40,
    })
  }
  // 9 hanging stamen drop lanterns dangling gracefully below the blossom heart
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * TAU
    const r = i < 8 ? 0.26 : 0
    const len = 0.32 + (i % 3) * 0.17
    const sx = bx + Math.cos(a) * r, sz = bz + Math.sin(a) * r
    s.add('brass', turned([[0.008, 0], [0.008, len]], 5), {at: [sx, by - 0.18 - len, sz], a: '#ffd884'})
    s.add('lamp', gem(0.062, 0.095, 0.085, 6), {at: [sx, by - 0.24 - len, sz], a: '#ffe490'})
  }
  // Sculpted green leafy calyx bell cap & brass finial collar crowning the top of the blossom
  s.add('leaf', turned([[0.34, 0], [0.26, 0.18], [0.10, 0.36], [0.05, 0.48]], 10), {
    at: [bx, by + 0.22, bz], a: '#369a6e', b: '#1c543e', smooth: 45,
  })
  s.add('brass', turned([[0.36, 0], [0.36, 0.04], [0.28, 0.08]], 10), {
    at: [bx, by + 0.20, bz], a: '#e6b84c', b: '#7c5214', smooth: 40,
  })
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.3
    s.add('leaf', leaf(0.58, 0.20, 0.20, 5), {
      at: [bx, by + 0.42, bz], turn: [1.65, -a + PI / 2, 0], a: '#4eb668', b: '#24683a',
    })
  }
  s.add('wood', turned([[0.042, 0], [0.042, 1.55]], 6), {at: [bx, by + 0.66, bz], a: '#74482a', smooth: 40})

  // ── 3. DELICATE PLEATED ORIGAMI LANTERN FESTOON arching high across the rafters ──
  const cordPts = Array.from({length: 13}, (_, i) => {
    const t = i / 12
    const rx = -4.2 + t * 8.4
    const ry = 4.65 - 0.42 * Math.sin(t * PI)
    const rz = 2.10 + 0.18 * Math.sin(t * PI * 2)
    return [rx, ry, rz]
  })
  s.add('brass', tube(cordPts, 0.016, {n: 6, steps: 20}), {a: '#9c6828', b: '#4a2c10', smooth: 40})

  const lanCount = 11
  const lanTints = ['#ff9e6c', '#ffd67a', '#6ad4cc', '#f282a8', '#c8a4f6']
  for (let i = 0; i < lanCount; i++) {
    const t = (i + 0.5) / lanCount
    const rx = -3.9 + t * 7.8
    const cy = 4.65 - 0.42 * Math.sin(t * PI)
    const rz = 2.10 + 0.18 * Math.sin(t * PI * 2)
    const drop = 0.14 + (i % 2) * 0.10
    const ly = cy - drop
    const r = i % 2 === 0 ? 0.145 : 0.12
    // Suspension string + top/bottom brass caps
    s.add('brass', turned([[0.006, 0], [0.006, drop]], 5), {at: [rx, ly + 0.12, rz], a: '#d8a642'})
    s.add('brass', turned([[0.05, 0], [0.05, 0.025]], 8), {at: [rx, ly + 0.11, rz], a: '#d8a642'})
    s.add('brass', turned([[0.045, 0], [0.045, 0.025]], 8), {at: [rx, ly - 0.135, rz], a: '#d8a642'})
    // Accordion-pleated paper lantern body (rich tinted warm glow, not blown out)
    s.add('lamp', turned([[0.04, -0.12], [r, 0], [0.04, 0.12]], 8), {
      at: [rx, ly, rz], a: '#ffffff', tint: lanTints[i % lanTints.length],
    })
    // Crimson silk tassel below each lantern
    s.add('cloth', turned([[0.022, 0], [0.012, 0.08], [0.008, 0.12]], 6), {
      at: [rx, ly - 0.25, rz], a: '#c83e54', b: '#681a28',
    })
  }

  return {group: s.finish(), tick: () => {}}
}
