// Opal Atelier guests — (1) tiny alien customer standing on two patterned gift
// boxes on the y=0.82 counter, waving excitedly, and (2) the lilac alien lady
// guest at the right edge (gz=1.08, ghy=1.74) with big expressive eyes turned
// toward the counter, pleated orange fan-crown hat, pearls, and emerald bracelet.
import {Set3, block, turned, slab, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {gem, star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('guests')

  // ── 1. Tiny Alien Customer on a Stack of Two Gift Boxes (on y = 0.82 counter) ──
  const kx = 1.66, ky = 0.82, kz = -1.14

  s.add('paintedWood', block(0.28, 0.14, 0.36, 0.012), {
    at: [kx, ky + 0.07, kz], turn: [0, 0.14, 0], a: '#547888', b: '#324c5c',
  })
  s.add('brass', block(0.29, 0.022, 0.37, 0.005), {
    at: [kx, ky + 0.125, kz], turn: [0, 0.14, 0], a: '#d8a648', b: '#7c5418',
  })
  s.add('paper', star(0.048, 0.022, 0.012, 5), {
    at: [kx - 0.145, ky + 0.068, kz - 0.02], turn: [0, -PI / 2 + 0.14, 0], a: '#ffd4d8', b: '#e098a8',
  })

  s.add('paintedWood', block(0.22, 0.11, 0.28, 0.012), {
    at: [kx + 0.01, ky + 0.195, kz + 0.02], turn: [0, -0.10, 0], a: '#7c4878', b: '#48244a',
  })
  s.add('brass', block(0.23, 0.022, 0.045, 0.004), {
    at: [kx + 0.01, ky + 0.20, kz + 0.02], turn: [0, -0.10, 0], a: '#eab84e', b: '#825614',
  })

  const fy = ky + 0.25
  const kc = [kx + 0.01, fy, kz + 0.02]
  for (const dz of [-0.045, 0.045]) {
    s.add('wood', ball(0.032, 1), {at: [kc[0], fy + 0.028, kc[2] + dz], size: [1.2, 0.85, 0.9], a: '#422c26', smooth: 40})
    s.add('cloth', turned([[0.026, 0], [0.026, 0.065]], 8), {at: [kc[0], fy + 0.04, kc[2] + dz], a: '#ffffff', tint: '#363c52', smooth: 40})
  }
  s.add('cloth', turned([[0.068, 0], [0.075, 0.08], [0.056, 0.15], [0, 0.16]], 10), {
    at: [kc[0], fy + 0.09, kc[2]], a: '#ffffff', tint: '#d8dce2', smooth: 45,
  })
  s.add('wood', block(0.055, 0.075, 0.075, 0.012), {
    at: [kc[0] - 0.06, fy + 0.12, kc[2] - 0.04], turn: [0, 0.25, 0], a: '#8c6438', b: '#4c3218',
  })
  s.add('skin', tube([[kc[0], fy + 0.21, kc[2] + 0.06], [kc[0] - 0.02, fy + 0.28, kc[2] + 0.13], [kc[0] - 0.04, fy + 0.35, kc[2] + 0.17]], 0.022, {n: 7, steps: 6}), {
    a: '#e0a8f0', b: '#9c68b8', smooth: 45,
  })
  s.add('skin', tube([[kc[0], fy + 0.21, kc[2] - 0.06], [kc[0] - 0.03, fy + 0.17, kc[2] - 0.09]], 0.020, {n: 7, steps: 5}), {
    a: '#e0a8f0', b: '#9c68b8', smooth: 45,
  })
  const khy = fy + 0.32
  s.add('skin', ball(0.095, 2), {at: [kc[0], khy, kc[2]], size: [0.95, 0.92, 1.05], a: '#e0a8f0', b: '#9c68b8', smooth: 45})
  for (const dz of [-1, 1]) {
    s.add('skin', ball(0.045, 1), {
      at: [kc[0] + 0.02, khy - 0.02, kc[2] + dz * 0.115], size: [0.6, 1.35, 0.75], turn: [dz * 0.45, 0, 0], a: '#e0a8f0', b: '#9c68b8', smooth: 40,
    })
  }
  for (const dz of [-0.038, 0.038]) {
    s.add('eye', ball(0.024, 1), {at: [kc[0] - 0.082, khy + 0.01, kc[2] + dz], size: [0.55, 1.15, 0.95], a: '#1e1030', smooth: 45})
    s.add('lamp', ball(0.008, 0), {at: [kc[0] - 0.095, khy + 0.022, kc[2] + dz - 0.008], a: '#ffffff'})
  }
  s.add('cloth', turned([[0.095, 0], [0.112, 0.035], [0.090, 0.075], [0, 0.085]], 12), {
    at: [kc[0] + 0.01, khy + 0.055, kc[2] - 0.01], turn: [0.22, 0, 0.12], a: '#ffffff', tint: '#46888c', smooth: 45,
  })
  s.add('brass', ball(0.018, 1), {at: [kc[0] + 0.02, khy + 0.14, kc[2] - 0.03], a: '#f0c454', smooth: 40})

  // ── 2. Lilac Alien Lady Guest (framed cleanly at right edge, facing camera/counter) ──
  const gx = 1.18, gz = 1.08

  // Rich plum velvet bell-skirt gown sweeping cleanly to the floor (y = 0 to 1.44)
  s.add('velvet', turned([
    [0.46, 0.00], [0.42, 0.32], [0.33, 0.70], [0.20, 1.02], [0.13, 1.18],
    [0.16, 1.32], [0.14, 1.42], [0.08, 1.46], [0, 1.46],
  ], 14), {at: [gx, 0, gz], a: '#64224a', b: '#2a0a20', smooth: 45})
  for (const ang of [-0.45, 0.05, 0.45]) {
    s.add('brass', tube([
      [gx - Math.cos(ang) * 0.22, 0.98, gz + Math.sin(ang) * 0.22],
      [gx - Math.cos(ang) * 0.35, 0.58, gz + Math.sin(ang) * 0.35],
      [gx - Math.cos(ang) * 0.44, 0.20, gz + Math.sin(ang) * 0.44],
    ], 0.011, {n: 5, steps: 8}), {a: '#eab84e', b: '#825614', smooth: 40})
  }
  // Cream silk lace collar & puff sleeves
  s.add('cloth', turned([[0.155, 0], [0.165, 0.04], [0.10, 0.07], [0, 0.07]], 12), {
    at: [gx, 1.40, gz], a: '#ffffff', tint: '#f4e6ce', smooth: 40,
  })
  for (const dz of [-0.155, 0.155]) {
    s.add('velvet', ball(0.095, 1), {at: [gx - 0.02, 1.36, gz + dz], size: [0.95, 1.1, 0.95], a: '#64224a', b: '#2a0a20', smooth: 45})
  }
  // Slender lilac neck + pearl necklace
  s.add('skin', turned([[0.050, 0], [0.044, 0.14]], 10), {at: [gx, 1.44, gz], a: '#e6baf4', b: '#9c68b8', smooth: 45})
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2
    s.add('ivory', ball(0.016, 1), {
      at: [gx + Math.cos(a) * 0.066, 1.475, gz + Math.sin(a) * 0.066], a: '#fff6e8', smooth: 40,
    })
  }

  // Raised arm admiring her sparkling EMERALD BRACELET in front of her chest
  s.add('skin', tube([
    [gx - 0.04, 1.34, gz + 0.15],
    [gx - 0.14, 1.32, gz + 0.20],
    [gx - 0.20, 1.44, gz + 0.08],
    [gx - 0.18, 1.54, gz + 0.02],
  ], 0.032, {n: 8, steps: 10}), {a: '#e6baf4', b: '#9c68b8', smooth: 45})
  s.add('brass', ring(0.044, 0.011, {n: 12, m: 5}), {
    at: [gx - 0.19, 1.48, gz + 0.06], turn: [0.5, 0.3, 0.4], a: '#f4ca5c', b: '#8e6218', smooth: 40,
  })
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2
    s.add('crystal', gem(0.019, 0.019, 0.014, 6), {
      at: [gx - 0.19 + Math.cos(a) * 0.045, 1.48 + Math.sin(a) * 0.02, gz + 0.06 + Math.sin(a) * 0.045],
      a: '#ffffff', b: '#0c7c48', tint: '#28f090',
    })
  }

  // Stylish low-poly faceted lilac alien head (y = 1.72, facing -X toward camera!)
  const ghy = 1.72
  s.add('skin', ball(0.190, 1), {
    at: [gx, ghy, gz], size: [0.96, 1.04, 1.06], turn: [0, 0.18, 0], a: '#ebd0f8', b: '#aa7ac4', smooth: 0,
  })
  // Twin pointed alien ear-frills & pearl drop earrings
  for (const dz of [-1, 1]) {
    s.add('skin', gem(0.042, 0.14, 0.06, 5), {
      at: [gx + 0.04, ghy + 0.03, gz + dz * 0.20], turn: [dz * 0.55, 0, -0.25], a: '#e6baf4', b: '#aa7ac4',
    })
    s.add('ivory', ball(0.025, 1), {at: [gx - 0.04, ghy - 0.15, gz + dz * 0.18], size: [0.85, 1.25, 0.85], a: '#fff6e4', smooth: 40})
  }
  // Large expressive dark alien eyes facing directly toward the camera (-X) + warm coral freckles
  for (const dz of [-0.072, 0.072]) {
    s.add('eye', ball(0.054, 2), {
      at: [gx - 0.168, ghy + 0.01, gz + dz], size: [0.55, 1.18, 0.95], a: '#241438', smooth: 45,
    })
    s.add('lamp', ball(0.017, 0), {at: [gx - 0.200, ghy + 0.034, gz + dz - 0.012], a: '#ffffff'})
    s.add('skin', ball(0.015, 0), {at: [gx - 0.158, ghy - 0.062, gz + dz * 1.32], size: [0.5, 0.7, 1.0], a: '#f08490'})
  }

  // Pleated Orange Silk Fan-Crown Hat with Gold Band & Pearl Clasp (y = 1.90)
  const hatY = ghy + 0.175
  s.add('brass', turned([[0.095, 0], [0.105, 0.045], [0.090, 0.065], [0, 0.065]], 12), {
    at: [gx, hatY, gz], a: '#e6b84c', b: '#825614', smooth: 40,
  })
  s.add('ivory', ball(0.034, 1), {at: [gx - 0.098, hatY + 0.032, gz], a: '#fff6e6', smooth: 45})
  const fanCrown = slab([
    [-0.105, 0], [0.105, 0], [0.23, 0.25], [0.0, 0.29], [-0.23, 0.25],
  ], 0.058, 0.012)
  s.add('cloth', fanCrown, {
    at: [gx + 0.01, hatY + 0.045, gz], turn: [0, -PI / 2 + 0.15, -0.15], a: '#ffffff', tint: '#e87e34', smooth: 25,
  })

  return {group: s.finish(), tick: () => {}}
}
