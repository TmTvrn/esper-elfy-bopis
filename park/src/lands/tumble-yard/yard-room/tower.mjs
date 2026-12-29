// Tumble Yard centerpiece — round 4-tier padded-vinyl stepped tower in teal,
// green, coral, and lilac with white stitched seams, yellow foam steps, winding
// clear-tube marble ball run with glowing star collector, and the shy teal
// smiling block creature with a green sprout perched on top.
import {Set3, block, turned, tube, ring, ball, leaf, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('tower')

  const cx = 0.05, cz = 4.65

  // ── 1. Four-Tier Round Padded-Vinyl Stepped Tower with White Stitched Seams ──
  const tiers = [
    {r: 1.56, y: 0.00, h: 0.34, col: '#2e8884'}, // Tier 1: deep teal
    {r: 1.24, y: 0.34, h: 0.34, col: '#4a9868'}, // Tier 2: soft meadow green
    {r: 0.90, y: 0.68, h: 0.34, col: '#e2745a'}, // Tier 3: warm coral
    {r: 0.56, y: 1.02, h: 0.30, col: '#9872b8'}, // Tier 4: soft lilac
  ]
  for (const t of tiers) {
    // Rounded padded vinyl cylinder drum
    const prof = [
      [t.r - 0.04, 0], [t.r, 0.05], [t.r, t.h - 0.06], [t.r - 0.05, t.h], [0, t.h],
    ]
    s.add('vinyl', turned(prof, 24), {
      at: [cx, t.y, cz], a: '#ffffff', b: '#403846', tint: t.col, wear: 0.14, smooth: 45,
    })
    // Crisp white stitched piping seam ring around top rim of each tier
    s.add('cloth', ring(t.r - 0.04, 0.018, {n: 24, m: 6}), {
      at: [cx, t.y + t.h - 0.02, cz], turn: [PI / 2, 0, 0], a: '#f4eee4', b: '#c2b8aa', smooth: 40,
    })
  }

  // Three padded yellow foam steps climbing up the left (+X) side of the tower
  const steps = [
    [cx + 1.52, 0.12, cz - 0.72, 0.42, 0.22, 0.36, 0.42],
    [cx + 1.20, 0.45, cz - 0.58, 0.40, 0.20, 0.34, 0.42],
    [cx + 0.88, 0.78, cz - 0.42, 0.38, 0.18, 0.32, 0.42],
  ]
  for (const [sx, sy, sz, w, h, d, ry] of steps) {
    s.add('vinyl', block(w, h, d, 0.045), {
      at: [sx, sy, sz], turn: [0, ry, 0], a: '#ffffff', b: '#886828', tint: '#f4c848', smooth: 35,
    })
  }

  // Two brass & wood lantern posts flanking the top lilac platform
  for (const dx of [-0.52, 0.52]) {
    s.add('wood', turned([[0.055, 0], [0.055, 0.04], [0.036, 0.08], [0.032, 0.68], [0.055, 0.72]], 10), {
      at: [cx + dx, 1.02, cz - 0.25], a: '#b8763e', b: '#683e1c', smooth: 40,
    })
    s.add('lamp', ball(0.085, 1), {
      at: [cx + dx, 1.82, cz - 0.25], a: '#fff0b4', smooth: 45,
    })
  }

  // ── 2. Spiral Clear-Tube Marble Ball Run Winding Around the Tower ──
  // Tall brass-capped vertical lift column on the back-right (-X, +Z)
  const colX = cx - 0.88, colZ = cz + 0.88
  s.add('glass', turned([[0.12, 0], [0.12, 2.35]], 12), {
    at: [colX, 0.34, colZ], a: '#eef8ff', smooth: 45,
  })
  s.add('brass', turned([[0.16, 0], [0.16, 0.08], [0.13, 0.14], [0, 0.16]], 12), {
    at: [colX, 2.66, colZ], a: '#e2b048', b: '#7c5014', smooth: 40,
  })
  // Little brass pinwheel spinner on top of the lift column
  s.add('brass', star(0.16, 0.05, 0.03, 5), {
    at: [colX, 2.88, colZ], turn: [0.3, 0.2, 0], a: '#f4ca5c', b: '#8c6018',
  })

  // Spiral track winding cleanly around the coral & green tiers down to the front star collector
  const trackPts = []
  const marbleColors = ['#ff6c78', '#ffd448', '#54e4dc', '#b884f8', '#78dc68']
  const trackSteps = 26
  for (let i = 0; i <= trackSteps; i++) {
    const t = i / trackSteps
    const a = -0.65 + t * (PI * 1.40)
    const r = 0.86 + t * 0.66
    const ty = 2.08 - t * 1.78
    const px = cx - Math.sin(a) * r
    const pz = cz - Math.cos(a) * r
    trackPts.push([px, ty, pz])

    if (i % 3 === 1 && i < trackSteps - 1) {
      s.add('resin', ball(0.064, 1), {
        at: [px, ty + 0.02, pz], a: '#ffffff', b: '#403850', tint: marbleColors[i % marbleColors.length], smooth: 45,
      })
    }
  }
  // Twin brass spiral rails + subtle lower trough so marbles shine clearly with zero glare wash
  s.add('brass', tube(trackPts.map(([x, y, z]) => [x, y - 0.045, z]), 0.024, {n: 6, steps: 24}), {
    a: '#e4b248', b: '#7c5014', smooth: 40,
  })
  s.add('brass', tube(trackPts.map(([x, y, z]) => [x, y + 0.055, z]), 0.014, {n: 6, steps: 24}), {
    a: '#ecc058', b: '#825616', smooth: 40,
  })

  // Front Brass & Glass Star Collector Arch at base of the ball run
  const boxX = cx - 0.12, boxZ = cz - 1.54
  s.add('brass', block(0.56, 0.46, 0.36, 0.03), {
    at: [boxX, 0.23, boxZ], a: '#dfac44', b: '#7a4e14', wear: 0.20,
  })
  s.add('lamp', ball(0.16, 1), {
    at: [boxX, 0.34, boxZ - 0.12], size: [1.0, 1.15, 0.65], a: '#ffeaa4', smooth: 45,
  })
  s.add('brass', star(0.11, 0.048, 0.025, 5), {
    at: [boxX, 0.34, boxZ - 0.22], a: '#f8d464', b: '#8e6218',
  })

  // ── 3. Teal Smiling Block Creature with Green Sprout Perched on Top (y = 1.32) ──
  const bx = cx, by = 1.32, bz = cz - 0.06
  // Little round stubby feet
  for (const dx of [-0.11, 0.11]) {
    s.add('vinyl', ball(0.058, 1), {at: [bx + dx, by + 0.04, bz - 0.04], size: [1.0, 0.72, 1.3], a: '#ffffff', tint: '#e8a848', smooth: 40})
  }
  // Plump rounded teal felt/foam cube body
  s.add('cloth', block(0.40, 0.44, 0.36, 0.11), {
    at: [bx, by + 0.26, bz], a: '#ffffff', b: '#225e64', tint: '#46b4b8', smooth: 45,
  })
  // Soft cream belly patch + stubby teal arms
  s.add('cloth', block(0.28, 0.20, 0.06, 0.028), {
    at: [bx, by + 0.18, bz - 0.165], a: '#ffffff', tint: '#f4e8c8', smooth: 40,
  })
  for (const sx of [-1, 1]) {
    s.add('cloth', ball(0.068, 1), {
      at: [bx + sx * 0.22, by + 0.22, bz - 0.02], size: [1.2, 0.7, 0.8], turn: [0, 0, sx * -0.45],
      a: '#ffffff', tint: '#46b4b8', smooth: 45,
    })
  }
  // Shy big glossy eyes facing -Z (toward camera) + rosy cheeks + tiny happy smile
  for (const dx of [-0.085, 0.085]) {
    s.add('ivory', ball(0.062, 1), {at: [bx + dx, by + 0.34, bz - 0.165], size: [0.95, 1.15, 0.55], a: '#ffffff', smooth: 45})
    s.add('eye', ball(0.038, 1), {at: [bx + dx, by + 0.34, bz - 0.188], size: [0.9, 1.1, 0.55], a: '#1a1228', smooth: 45})
    s.add('lamp', ball(0.014, 0), {at: [bx + dx + 0.012, by + 0.36, bz - 0.205], a: '#ffffff'})
    s.add('cloth', ball(0.032, 0), {at: [bx + dx * 1.45, by + 0.28, bz - 0.17], size: [1.1, 0.7, 0.4], a: '#ffffff', tint: '#f49894'})
  }
  // Twin bright green sprout leaves on top of head!
  s.add('leaf', turned([[0.016, 0], [0.014, 0.11]], 6), {at: [bx, by + 0.46, bz], a: '#62b444', smooth: 40})
  s.add('leaf', leaf(0.22, 0.10, 0.30, 5), {at: [bx, by + 0.56, bz], turn: [0.2, 0.3, 0.55], a: '#88d84c', b: '#428424'})
  s.add('leaf', leaf(0.20, 0.09, 0.28, 5), {at: [bx, by + 0.56, bz], turn: [-0.15, -2.6, 0.55], a: '#9ae258', b: '#4a8e28'})

  return {group: s.finish(), tick: () => {}}
}
