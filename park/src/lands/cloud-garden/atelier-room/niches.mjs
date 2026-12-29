// Opal Atelier display niches — five brass-framed plum-velvet niches with
// spotlights, larger sculpted velvet necklace busts, cut-stone necklaces,
// glowing crystal castle clusters, and miniature moon & wheel stands.
import {Set3, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {gem, star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('niches')

  const nicheX = 2.48
  const shelfY = 1.18
  const nicheH = 0.96
  const nicheW = 0.72
  const nicheCenters = [-1.74, -1.00, -0.26, 0.48, 1.22]

  // Lower cabinet back + brass-trimmed niche shelf + top cornice
  s.add('wood', block(0.46, 0.40, 4.20, 0.015), {
    at: [2.42, 0.96, -0.20], a: '#3a1a2e', b: '#200c18', along: 'z',
  })
  s.add('brass', block(0.50, 0.045, 4.24, 0.012), {
    at: [2.40, shelfY, -0.20], a: '#e6b84c', b: '#7c5216', wear: 0.16,
  })
  s.add('brass', block(0.42, 0.06, 4.24, 0.012), {
    at: [2.42, shelfY + nicheH, -0.20], a: '#e2b448', b: '#7a5014', wear: 0.14,
  })

  for (let i = 0; i <= 5; i++) {
    const dz = -2.05 + i * 0.74
    s.add('wood', block(0.38, nicheH, 0.08, 0.01), {
      at: [2.44, shelfY + nicheH / 2, dz], a: '#2e1628', b: '#180a14', along: 'y',
    })
    s.add('brass', block(0.048, nicheH - 0.04, 0.056, 0.01), {
      at: [2.25, shelfY + nicheH / 2, dz], a: '#e8ba50', b: '#825618', wear: 0.18,
    })
  }

  // Fuller, taller velvet necklace bust silhouette filling each niche cleanly
  const bustProfile = [
    [0.105, 0.00], [0.105, 0.03], [0.056, 0.06], [0.048, 0.14],
    [0.125, 0.22], [0.205, 0.34], [0.245, 0.50], [0.205, 0.60],
    [0.112, 0.66], [0.095, 0.74], [0.082, 0.76], [0, 0.76],
  ]

  nicheCenters.forEach((nz, idx) => {
    // Deep plum velvet backing
    s.add('velvet', block(0.06, nicheH - 0.06, nicheW - 0.04, 0.005), {
      at: [nicheX + 0.08, shelfY + nicheH / 2, nz], a: '#4a1d42', b: '#220b20',
    })
    // Recessed brass spotlight bezel + warm glowing lamp disc
    s.add('brass', turned([[0.095, 0], [0.095, 0.025], [0.068, 0.035], [0, 0.035]], 12), {
      at: [2.36, shelfY + nicheH - 0.04, nz], turn: [PI, 0, 0], a: '#e8bc54', b: '#885c18', smooth: 40,
    })
    s.add('lamp', ball(0.064, 1), {
      at: [2.36, shelfY + nicheH - 0.045, nz], size: [1, 0.42, 1], a: '#fff2c4',
    })

    // Sculpted velvet necklace bust
    const bx = 2.38
    const by = shelfY + 0.024
    s.add('velvet', turned(bustProfile, 14), {
      at: [bx, by, nz], size: [0.68, 1.0, 1.05], a: '#501c3c', b: '#260a1c', smooth: 45,
    })
    s.add('brass', turned([[0.112, 0], [0.112, 0.024], [0.095, 0.034], [0, 0.034]], 12), {
      at: [bx, by, nz], a: '#e6b64c', b: '#7c5014', smooth: 40,
    })

    // Heavy gold bead/link necklace draping cleanly across the bust front (-X)
    const chainPts = [
      [bx - 0.06, by + 0.68, nz - 0.14],
      [bx - 0.13, by + 0.54, nz - 0.17],
      [bx - 0.175, by + 0.42, nz - 0.10],
      [bx - 0.19, by + 0.36, nz],
      [bx - 0.175, by + 0.42, nz + 0.10],
      [bx - 0.13, by + 0.54, nz + 0.17],
      [bx - 0.06, by + 0.68, nz + 0.14],
    ]
    s.add('brass', tube(chainPts, 0.013, {n: 6, steps: 14}), {
      a: '#f6ce62', b: '#946618', smooth: 40,
    })

    const px = bx - 0.205
    const py = by + 0.32
    if (idx === 0) {
      // Bust 1: Large Turquoise Teardrop Prism Pendant + Aqua Stones
      s.add('crystal', gem(0.082, 0.11, 0.135, 6, 0.018), {
        at: [px, py, nz], size: [0.55, 1.0, 0.88], a: '#ffffff', b: '#10949c', tint: '#46f0e4',
      })
      for (const dz of [-0.11, -0.06, 0.06, 0.11]) {
        s.add('crystal', gem(0.028, 0.028, 0.028, 6), {
          at: [bx - 0.18, by + 0.43 + Math.abs(dz) * 0.72, nz + dz], a: '#ffffff', b: '#14a0a8', tint: '#5cf4e8',
        })
      }
    } else if (idx === 1) {
      // Bust 2: Golden Sunburst Star-Crystal Pendant
      s.add('crystal', star(0.135, 0.052, 0.05, 6), {
        at: [px, py + 0.01, nz], turn: [0, -PI / 2, 0], a: '#ffffff', b: '#c87818', tint: '#ffd458',
      })
      s.add('lamp', gem(0.044, 0.062, 0.062, 6), {
        at: [px - 0.018, py + 0.01, nz], size: [0.5, 1, 0.85], a: '#fff0a4',
      })
    } else if (idx === 2) {
      // Bust 3: Violet Amethyst Diamond Pendant + Lilac Side Stones
      s.add('crystal', gem(0.078, 0.105, 0.135, 6, 0.015), {
        at: [px, py, nz], size: [0.55, 1.0, 0.85], a: '#ffffff', b: '#6820a8', tint: '#d482ff',
      })
      for (const dz of [-0.10, 0.10]) {
        s.add('crystal', gem(0.030, 0.032, 0.032, 6), {
          at: [bx - 0.175, by + 0.45, nz + dz], a: '#ffffff', b: '#8234c0', tint: '#e8a4ff',
        })
      }
    } else if (idx === 3) {
      // Bust 4: Sculpted Turquoise Spiral-Coil Medallion Pendant
      const spiralPts = []
      for (let k = 0; k <= 18; k++) {
        const t = k / 18
        const a = t * PI * 3.6
        const r = 0.016 + t * 0.082
        spiralPts.push([px - 0.01, py + 0.01 + Math.sin(a) * r, nz + Math.cos(a) * r])
      }
      s.add('enamel', tube(spiralPts, 0.020, {n: 6, steps: 18}), {
        a: '#38e0ee', b: '#107e94', smooth: 45,
      })
      s.add('brass', ring(0.098, 0.014, {n: 16, m: 6}), {
        at: [px, py + 0.01, nz], turn: [0, PI / 2, 0], a: '#f4ca58', b: '#8c6018', smooth: 40,
      })
    } else {
      // Bust 5: Rose-Peach Flame Crystal Pendant
      s.add('crystal', gem(0.074, 0.098, 0.115, 6, 0.012), {
        at: [px, py + 0.01, nz], size: [0.55, 1.0, 0.85], a: '#ffffff', b: '#d44868', tint: '#ffa4b4',
      })
      for (const dz of [-0.09, 0.09]) {
        s.add('crystal', gem(0.028, 0.030, 0.030, 6), {
          at: [bx - 0.175, by + 0.45, nz + dz], a: '#ffffff', b: '#d46838', tint: '#ffc484',
        })
      }
    }
  })

  // ── Small Glowing Crystal Castles / Prism Clusters along the Niche Shelf ──
  const castleSites = [
    [-1.31, '#e8c4ff', '#78e8f4'],
    [-0.57, '#ffe0a4', '#e0a8ff'],
    [0.17, '#a8e4ff', '#ffc4e0'],
    [0.91, '#ffe4b4', '#94e8dc'],
  ]
  for (const [cz, c1, c2] of castleSites) {
    const base = [2.28, shelfY + 0.025, cz]
    s.add('crystal', gem(0.034, 0.16, 0.01, 6, 0.05), {at: [base[0], base[1] + 0.09, base[2]], a: '#ffffff', b: '#8868b8', tint: c1})
    s.add('crystal', gem(0.026, 0.11, 0.01, 6, 0.03), {at: [base[0] - 0.02, base[1] + 0.06, base[2] - 0.048], turn: [0.15, 0, 0.1], a: '#ffffff', b: '#5498b8', tint: c2})
    s.add('crystal', gem(0.024, 0.095, 0.01, 6, 0.03), {at: [base[0] - 0.01, base[1] + 0.05, base[2] + 0.048], turn: [-0.14, 0, 0.08], a: '#ffffff', b: '#c49860', tint: '#fff0c8'})
  }

  // Tiny gold wheel-medallion stand & crescent-moon stand in the center shelf gap
  const standY = shelfY + 0.025
  s.add('brass', ring(0.085, 0.013, {n: 14, m: 6}), {
    at: [2.25, standY + 0.13, -0.62], turn: [0, PI / 2, 0], a: '#f4ca58', b: '#8c6018', smooth: 40,
  })
  s.add('brass', block(0.014, 0.16, 0.014, 0.003), {
    at: [2.25, standY + 0.13, -0.62], a: '#f4ca58', b: '#8c6018',
  })
  s.add('brass', turned([[0.048, 0], [0.048, 0.015], [0.012, 0.02], [0.012, 0.12], [0.065, 0.125], [0.065, 0.14]], 10), {
    at: [2.24, standY, -0.42], a: '#f0c454', b: '#8a5c16', smooth: 40,
  })
  s.add('lamp', ring(0.062, 0.015, {n: 12, m: 5, arc: PI * 1.35}), {
    at: [2.24, standY + 0.21, -0.42], turn: [0, PI / 2, 0.9], a: '#ffe898', smooth: 40,
  })

  return {group: s.finish(), tick: () => {}}
}
