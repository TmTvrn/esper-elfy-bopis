// Glass Grove golden crystal tree — cast-gold gnarled trunk & sweeping organic
// boughs on a brass-trimmed plinth, seven glowing frosted crystal prism buds,
// hanging gold rings on twigs, and flanking crystal-spire clusters.
import {Set3, block, turned, tube, ring, PI} from '../../../style/pbr/kit.mjs'
import {gem} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('tree')

  // Positioned on the left side of the y = 0.82 counter
  const tx = 1.98
  const ty = 1.16
  const tz = -1.96

  // Stepped dark plum & brass plinth connecting solidly down to counter top (y = 0.82)
  s.add('wood', block(0.56, 0.30, 0.72, 0.015), {
    at: [tx, 0.97, tz], a: '#36192c', b: '#1c0c18', along: 'z',
  })
  s.add('brass', block(0.60, 0.045, 0.76, 0.012), {
    at: [tx, ty - 0.02, tz], a: '#e6b64c', b: '#825614', wear: 0.16,
  })
  s.add('crystal', turned([[0.22, 0], [0.22, 0.025], [0.16, 0.045], [0, 0.05]], 12), {
    at: [tx, ty, tz], a: '#ffffff', b: '#2a1242', tint: '#62368a',
  })

  // Organic gnarled cast-gold trunk sweeping upward with natural S-curve
  const trunk = [
    [tx, ty + 0.02, tz],
    [tx - 0.02, ty + 0.22, tz - 0.06],
    [tx + 0.02, ty + 0.44, tz + 0.05],
    [tx - 0.01, ty + 0.66, tz + 0.01],
  ]
  s.add('brass', tube(trunk, 0.056, {n: 10, steps: 12}), {
    a: '#ecc054', b: '#8a5c14', wear: 0.15, smooth: 45,
  })
  for (let i = 0; i < 4; i++) {
    const a = i * (PI / 2) + 0.4
    s.add('brass', tube([
      [tx, ty + 0.18, tz],
      [tx + Math.cos(a) * 0.12, ty + 0.08, tz + Math.sin(a) * 0.12],
      [tx + Math.cos(a) * 0.20, ty + 0.02, tz + Math.sin(a) * 0.20],
    ], 0.028, {n: 7, steps: 6}), {
      a: '#e2b244', b: '#7c5012', smooth: 45,
    })
  }

  // Seven graceful curving gold boughs tipped with frosted crystal prism buds (shared crystal mesh via tint!)
  const branches = [
    [[tx - 0.02, ty + 0.56, tz - 0.28], [tx - 0.05, ty + 0.68, tz - 0.52], '#ffb898', [0.072, 0.145, 0.072], [-0.95, 0, 0.15]],
    [[tx - 0.01, ty + 0.72, tz - 0.22], [tx - 0.03, ty + 0.88, tz - 0.38], '#d898ff', [0.080, 0.165, 0.080], [-0.72, 0, 0.1]],
    [[tx + 0.01, ty + 0.84, tz - 0.12], [tx - 0.01, ty + 1.04, tz - 0.22], '#7cece4', [0.084, 0.175, 0.084], [-0.36, 0, 0.05]],
    [[tx + 0.02, ty + 0.90, tz + 0.02], [tx + 0.01, ty + 1.18, tz + 0.02], '#d48eff', [0.090, 0.195, 0.090], [0.05, 0, 0]],
    [[tx + 0.01, ty + 0.86, tz + 0.20], [tx - 0.02, ty + 1.06, tz + 0.32], '#ffc498', [0.084, 0.175, 0.084], [0.42, 0, -0.05]],
    [[tx - 0.02, ty + 0.72, tz + 0.30], [tx - 0.04, ty + 0.86, tz + 0.48], '#78e8e4', [0.076, 0.155, 0.076], [0.78, 0, -0.1]],
    [[tx - 0.04, ty + 0.62, tz + 0.40], [tx - 0.06, ty + 0.72, tz + 0.58], '#98f0e8', [0.068, 0.135, 0.068], [1.05, 0, -0.12]],
  ]

  for (const [mid, tip, tintCol, sc, trn] of branches) {
    s.add('brass', tube([[tx, ty + 0.58, tz], mid, tip], 0.024, {n: 7, steps: 8}), {
      a: '#ecc054', b: '#885c14', smooth: 45,
    })
    s.add('brass', turned([[0.034, 0], [0.048, 0.04], [0.038, 0.055], [0, 0.04]], 8), {
      at: tip, turn: trn, a: '#e6b84c', b: '#825614', smooth: 35,
    })
    s.add('crystal', gem(sc[0], sc[1], sc[1] * 0.45, 6, 0.03), {
      at: [tip[0], tip[1] + 0.04, tip[2]], turn: trn, a: '#ffffff', b: '#68588c', tint: tintCol,
    })
    s.add('lamp', gem(sc[0] * 0.42, sc[1] * 0.42, sc[1] * 0.25, 6), {
      at: [tip[0], tip[1] + 0.03, tip[2]], turn: trn, a: '#ffffff', tint: tintCol,
    })
  }

  // Hanging gold rings & tiny gem pendants dangling from the twigs
  const hangings = [
    [tx - 0.04, ty + 0.62, tz - 0.36, 0.058, '#f094d8'],
    [tx - 0.02, ty + 0.64, tz - 0.20, 0.070, '#b888ff'],
    [tx - 0.04, ty + 0.68, tz + 0.34, 0.048, '#ff98b8'],
  ]
  for (const [hx, hy, hz, r, gemCol] of hangings) {
    s.add('brass', turned([[0.005, 0], [0.005, 0.14]], 5), {
      at: [hx, hy - 0.14, hz], a: '#f0c452', b: '#8c6016',
    })
    s.add('brass', ring(r, 0.011, {n: 14, m: 6}), {
      at: [hx, hy - 0.14 - r, hz], turn: [0, PI / 2, 0], a: '#f6ce62', b: '#946818', smooth: 40,
    })
    s.add('crystal', gem(0.028, 0.034, 0.034, 6), {
      at: [hx, hy - 0.14 - r * 2, hz], a: '#ffffff', b: '#6c3494', tint: gemCol,
    })
  }

  // Flanking miniature crystal-spire clusters on plinth
  for (const [cz, h1, h2] of [[tz - 0.30, 0.24, 0.15], [tz + 0.26, 0.26, 0.16]]) {
    s.add('crystal', gem(0.032, h1, 0.01, 6, 0.05), {at: [tx + 0.08, ty + h1 * 0.5, cz], a: '#ffffff', b: '#7894d8', tint: '#d8e8ff'})
    s.add('crystal', gem(0.026, h2, 0.01, 6, 0.04), {at: [tx + 0.04, ty + h2 * 0.5, cz - 0.055], turn: [0.16, 0, 0.08], a: '#ffffff', b: '#a868b8', tint: '#ffd8f0'})
    s.add('crystal', gem(0.024, h2 * 0.85, 0.01, 6, 0.03), {at: [tx + 0.05, ty + h2 * 0.42, cz + 0.055], turn: [-0.14, 0, -0.06], a: '#ffffff', b: '#3498a4', tint: '#98f4ee'})
  }

  return {group: s.finish(), tick: () => {}}
}
