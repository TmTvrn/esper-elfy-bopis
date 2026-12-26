// Mendmoss — gentle sleeping moss giant on the right side of Tumble Yard,
// shifted slightly right (mx=-2.82) to reveal the stuck-adult tunnel behind,
// with vibrant velvety green moss cap & arms, mending stitches, small daisies,
// closed peaceful eyes, and a wide faceted fiery-orange amber stone across his belly!
import {Set3, block, turned, tube, ball, leaf, PI} from '../../../style/pbr/kit.mjs'
import {gem} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('mendmoss')

  const mx = -2.82, mz = 5.65

  // ── 1. Mendmoss Body (soft cream felt belly + lush velvety garden-green moss cap & arms) ──
  s.add('cloth', turned([
    [0.92, 0.00], [1.08, 0.25], [1.12, 0.65], [0.96, 1.10],
    [0.72, 1.48], [0.45, 1.72], [0, 1.78],
  ], 18), {
    at: [mx, 0.0, mz], size: [1.06, 1.0, 0.92], a: '#ece0c6', b: '#b4a282', smooth: 45,
  })

  // Lush velvety moss-green crown cap & shoulder mantle (using cloth/leaf so it stays vibrant green!)
  s.add('cloth', ball(0.86, 2), {
    at: [mx, 1.48, mz + 0.14], size: [1.14, 0.72, 1.02], a: '#ffffff', b: '#2c541a', tint: '#6ca638', smooth: 40,
  })
  // Mossy green tuft lumps along the brow brim
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.28
    s.add('leaf', ball(0.20, 1), {
      at: [mx + Math.sin(a) * 0.62, 1.62 - Math.abs(i) * 0.04, mz - 0.36 + Math.abs(i) * 0.09],
      size: [1.15, 0.78, 0.85], a: '#74b03e', b: '#36601c', smooth: 40,
    })
  }
  // Plump mossy-green arms hugging the wide orange amber-stone in front of belly
  for (const sx of [-1, 1]) {
    s.add('cloth', ball(0.44, 2), {
      at: [mx + sx * 0.82, 0.88, mz - 0.52], size: [0.85, 1.0, 0.95], turn: [0, 0, sx * 0.28],
      a: '#ffffff', b: '#2c541a', tint: '#6ca638', smooth: 40,
    })
  }
  // Soft cream face oval beneath the mossy brow
  s.add('cloth', ball(0.56, 2), {
    at: [mx, 1.38, mz - 0.42], size: [1.12, 0.68, 0.65], a: '#f2e6ce', b: '#beaa8a', smooth: 45,
  })

  // Peaceful closed sleeping eyelids, rosy cheeks, and content gentle smile
  for (const sx of [-1, 1]) {
    s.add('wood', tube([
      [mx + sx * 0.14, 1.44, mz - 0.78],
      [mx + sx * 0.28, 1.39, mz - 0.76],
      [mx + sx * 0.43, 1.45, mz - 0.70],
    ], 0.030, {n: 6, steps: 6}), {a: '#583448', b: '#2e1824', smooth: 40})
    s.add('cloth', ball(0.105, 1), {
      at: [mx + sx * 0.42, 1.28, mz - 0.71], size: [1.1, 0.65, 0.4], a: '#ffffff', tint: '#ec9c94', smooth: 40,
    })
  }
  s.add('wood', tube([
    [mx - 0.18, 1.28, mz - 0.80],
    [mx, 1.21, mz - 0.82],
    [mx + 0.18, 1.28, mz - 0.80],
  ], 0.028, {n: 6, steps: 6}), {a: '#623a4a', b: '#321c26', smooth: 40})

  // Mending stitches across Mendmoss's lower cream belly (in front of belly surface)
  for (let i = -2; i <= 2; i++) {
    s.add('wood', block(0.028, 0.10, 0.026, 0.005), {
      at: [mx + i * 0.16, 0.44, mz - 1.05 + Math.abs(i) * 0.04], turn: [0, 0, (i % 2 ? 0.28 : -0.28)],
      a: '#7c5234', b: '#422816',
    })
  }

  // Twin green crown leaves & pink mossy blossom on top of Mendmoss's head
  s.add('leaf', leaf(0.54, 0.25, 0.25, 6), {
    at: [mx + 0.16, 1.98, mz - 0.05], turn: [-0.25, 0.35, 0.52], a: '#9ce04c', b: '#4c8422',
  })
  s.add('leaf', leaf(0.48, 0.22, 0.22, 6), {
    at: [mx - 0.12, 1.96, mz - 0.02], turn: [-0.15, -2.5, 0.48], a: '#88d242', b: '#44781e',
  })
  s.add('cloth', ball(0.15, 1), {
    at: [mx - 0.06, 1.96, mz - 0.20], size: [1.2, 0.85, 1.0], a: '#ffffff', tint: '#f27898', smooth: 40,
  })
  const daisies = [
    [mx + 0.46, 1.66, mz - 0.52], [mx - 0.38, 1.72, mz - 0.48],
    [mx + 0.84, 1.08, mz - 0.84], [mx - 0.84, 1.12, mz - 0.82],
    [mx + 0.88, 0.76, mz - 0.82], [mx - 0.88, 0.78, mz - 0.80],
  ]
  for (const [dx, dy, dz] of daisies) {
    s.add('ivory', ball(0.064, 0), {at: [dx, dy, dz], size: [1.1, 1.1, 0.5], a: '#fff8ec'})
    s.add('brass', ball(0.030, 0), {at: [dx, dy, dz - 0.026], a: '#f8c83c'})
  }

  // ── 2. Wide Faceted Fiery-Orange Amber-Stone cradled prominently across Mendmoss's belly ──
  s.add('resin', gem(0.38, 0.72, 0.68, 6, 0.14), {
    at: [mx, 0.88, mz - 0.98], turn: [0.10, 0.06, PI / 2], size: [0.85, 1.0, 0.65],
    a: '#f48418', b: '#9e3804',
  })

  // ── 3. Four Pastel Painted Eggs & Tiny Mushroom nestled beside Mendmoss ──
  const eggProf = [
    [0.0, 0.0], [0.16, 0.02], [0.26, 0.16], [0.27, 0.34], [0.21, 0.52], [0.10, 0.64], [0.0, 0.68],
  ]
  const eggs = [
    [mx + 1.24, 0.02, mz - 0.88, 0.94, '#9248be'],
    [mx + 0.72, 0.02, mz - 1.18, 0.78, '#e8ca6e'],
    [mx + 0.14, 0.02, mz - 1.38, 0.98, '#e46458'],
    [mx - 0.50, 0.02, mz - 1.42, 0.82, '#449ca8'],
  ]
  for (const [ex, ey, ez, sc, col] of eggs) {
    s.add('paintedWood', turned(eggProf, 14), {
      at: [ex, ey, ez], size: sc, a: '#ffffff', b: '#483c48', tint: col, wear: 0.14, smooth: 45,
    })
  }
  s.add('ivory', turned([[0.06, 0], [0.05, 0.16]], 8), {at: [mx - 1.15, 0.02, mz - 0.76], a: '#f4e6d0', smooth: 40})
  s.add('paintedWood', turned([[0.15, 0], [0.14, 0.06], [0.08, 0.13], [0, 0.15]], 10), {
    at: [mx - 1.15, 0.15, mz - 0.76], a: '#e24c48', b: '#882020', smooth: 40,
  })

  return {group: s.finish(), tick: () => {}}
}
