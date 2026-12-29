// Opal Atelier architecture — enclosing plum-walnut walls, polished floor,
// brass cornice, and bright warm peach/rose/gold pleated silk fan ceiling.
import {Set3, block, turned, slab, PI} from '../../../style/pbr/kit.mjs'

export const ready = true

export function build() {
  const s = new Set3('architecture')

  // Polished dark stone/terrazzo floor
  s.add('stone', block(7.5, 0.12, 10.0, 0.01), {
    at: [1.5, -0.06, -0.2], a: '#2e2238', b: '#1e1628', k: [0.35],
  })

  // Main dark plum-walnut back wall + enclosing left & right return walls
  s.add('wood', block(0.18, 4.4, 10.0, 0.01), {
    at: [2.72, 2.10, -0.2], a: '#2a1a34', b: '#160c20', along: 'z',
  })
  s.add('wood', block(4.4, 4.4, 0.18, 0.01), {
    at: [0.9, 2.10, -3.4], a: '#2e1c38', b: '#180e22', along: 'x',
  })
  s.add('wood', block(4.4, 4.4, 0.18, 0.01), {
    at: [0.9, 2.10, 3.2], a: '#2e1c38', b: '#180e22', along: 'x',
  })

  // Warm plum-rose frieze behind the JEWELRY sign and ceiling swags
  s.add('velvet', block(0.10, 1.55, 9.0, 0.01), {
    at: [2.56, 2.95, -0.2], a: '#7a3458', b: '#421632',
  })

  // Brass upper cornice rail & side pilasters
  s.add('brass', block(0.14, 0.07, 8.6, 0.015), {
    at: [2.46, 2.54, -0.2], a: '#e6b84e', b: '#7c5418', wear: 0.15,
  })
  for (const pz of [-2.85, 2.45]) {
    s.add('wood', block(0.32, 3.8, 0.30, 0.02), {
      at: [2.32, 1.90, pz], a: '#341e3e', b: '#1a1024', along: 'y',
    })
    s.add('brass', block(0.36, 0.09, 0.34, 0.015), {
      at: [2.32, 2.54, pz], a: '#e6b84e', b: '#7a5218', wear: 0.18,
    })
  }

  // Lush continuous folded pleated silk fan ceiling in peach, rose-pink, cream, and gold
  const fanCenters = [-2.55, -1.45, -0.35, 0.75, 1.85]
  const pleatTints = ['#ffe2c2', '#e88ca0', '#ffeed4', '#c86484', '#ffd4b0', '#f0a4ac']
  const pleatGeo = slab([
    [-0.04, 0], [0.04, 0], [0.24, 1.55], [-0.24, 1.55],
  ], 0.05, 0.014)

  for (const fz of fanCenters) {
    s.add('brass', turned([[0.09, 0], [0.09, 0.03], [0.05, 0.06], [0, 0.07]], 10), {
      at: [2.40, 2.54, fz], turn: [0, 0, PI / 2], a: '#f0c458', b: '#845a18', smooth: 40,
    })
    const ribCount = 15
    for (let i = 0; i < ribCount; i++) {
      const t = i / (ribCount - 1)
      const ang = -1.26 + t * 2.52
      const tiltX = 0.24
      const tint = pleatTints[i % pleatTints.length]
      s.add('cloth', pleatGeo, {
        at: [2.38, 2.54, fz],
        turn: [ang, PI / 2, tiltX],
        a: '#ffffff', b: '#d4989e', tint, smooth: 25,
      })
    }
  }

  // Warm peach-rose ceiling backing behind the silk fans
  s.add('cloth', block(5.5, 0.14, 10.0, 0.01), {
    at: [1.2, 3.65, -0.2], a: '#c87484', b: '#78344e',
  })

  return {group: s.finish(), tick: () => {}}
}
