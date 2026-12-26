// Translucent glowing aquamarine spring-water channel running underneath the Sixth Boat keel,
// stepped tide-stone curbs, flagstone guest walkways, arched brass-and-stone footbridges,
// and the grand Tide Court archway framing the court vista ahead.
import {Set3, block, turned, tube, ball, ring, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {
  AQUA_GLOW, BRASS, CREAM, DEEP_NAVY, GOLD_TRIM, HULL_PATINA, LANTERN_WARM,
  SEA_SLATE, TIDE_STONE, TIDE_STONE_DARK, WATER_BED, WATER_SURFACE,
} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('channel')
  buildChannelAndWalkways(s)
  buildFootbridges(s)
  buildCourtArchway(s)
  return {group: s.finish()}
}

function buildChannelAndWalkways(s) {
  // Recessed spring-water channel bed (x = -1.25..+1.25, z = -8.5..+14.0)
  s.add('stone', block(2.6, 0.16, 23.0, 0.01), {at: [0, -0.26, 2.75], ...WATER_BED})
  // Central glowing aquamarine spring current ribbon running down the channel floor
  s.add('lamp', block(0.82, 0.04, 22.4, 0.01), {at: [0, -0.16, 2.75], ...AQUA_GLOW})
  // Smooth submerged river stones & luminous tide-pearls along the spring bed
  for (let i = 0; i < 18; i++) {
    const z = -6.2 + i * 1.12
    const sx = ((i * 7) % 5 - 2) * 0.34
    s.add('stone', ball(0.16 + (i % 3) * 0.04, 2).scale(1.3, 0.45, 1.1), {
      at: [sx, -0.15, z], smooth: 45, ...(i % 2 ? TIDE_STONE_DARK : SEA_SLATE),
    })
    if (i % 3 === 0) {
      s.add('lamp', ball(0.065, 2).scale(1.1, 0.65, 1.1), {at: [-sx * 0.7, -0.13, z + 0.35], smooth: 50, ...AQUA_GLOW})
    }
  }
  // Translucent shimmering aquamarine water surface sheet at y = -0.05
  s.add('glass', block(2.44, 0.03, 22.8, 0.004), {at: [0, -0.05, 2.75], ...WATER_SURFACE})

  // Stepped tide-stone curbs & flanking guest walkways on both sides (x = ±1.25..±5.4)
  for (const side of [-1, 1]) {
    // Inner recessed stone curb wall dropping into the spring channel
    s.add('stone', block(0.28, 0.32, 23.0, 0.025), {at: [side * 1.32, -0.08, 2.75], ...TIDE_STONE})
    s.add('brass', block(0.06, 0.03, 22.8, 0.008), {at: [side * 1.19, 0.085, 2.75], ...BRASS})
    // Stepped lower ledge inside channel edge
    s.add('stone', block(0.22, 0.14, 22.8, 0.02), {at: [side * 1.1, -0.14, 2.75], ...TIDE_STONE_DARK})
    // Main guest walkway deck (y = 0)
    s.add('stone', block(4.4, 0.22, 23.2, 0.02), {at: [side * 3.6, -0.11, 2.75], ...TIDE_STONE})
    // Patterned sea-slate & cream inlaid flagstone runner + brass guide strip
    for (let i = 0; i < 16; i++) {
      const z = -6.4 + i * 1.32
      s.add('stone', block(1.38, 0.018, 1.12, 0.006), {
        at: [side * 2.45, 0.008, z],
        ...(i % 2 ? SEA_SLATE : TIDE_STONE_DARK),
      })
    }
    s.add('brass', block(0.055, 0.02, 22.4, 0.006), {at: [side * 1.72, 0.008, 2.75], ...BRASS})
    s.add('brass', block(0.055, 0.02, 22.4, 0.006), {at: [side * 3.18, 0.008, 2.75], ...BRASS})
  }
}

function buildFootbridges(s) {
  // Two graceful low arched brass-and-stone footbridges spanning the spring channel (z = 1.5 and z = 7.5)
  for (const bz of [1.5, 7.5]) {
    const segs = 9
    for (let i = 0; i < segs; i++) {
      const t = (i + 0.5) / segs
      const x = -1.45 + t * 2.9
      const archY = 0.04 + 0.34 * Math.sin(t * PI)
      const tilt = 0.24 * Math.cos(t * PI)
      s.add('stone', block(0.36, 0.1, 1.56, 0.016), {
        at: [x, archY, bz], turn: [0, 0, tilt], smooth: 25, ...TIDE_STONE,
      })
      if (i % 2 === 0) {
        s.add('brass', block(0.05, 0.115, 1.6, 0.008), {
          at: [x, archY + 0.006, bz], turn: [0, 0, tilt], ...BRASS,
        })
      }
    }
    // Arched brass handrails & low tide-stone end-posts on both edges of each footbridge
    for (const dz of [-0.74, 0.74]) {
      const railPts = Array.from({length: 9}, (_, i) => {
        const t = i / 8
        return [-1.45 + t * 2.9, 0.72 + 0.34 * Math.sin(t * PI), bz + dz]
      })
      s.add('brass', tube(railPts, 0.028, {n: 8, steps: 18}), {smooth: 45, ...GOLD_TRIM})
      const lowPts = railPts.map(([x, y, z]) => [x, y - 0.32, z])
      s.add('brass', tube(lowPts, 0.018, {n: 6, steps: 18}), {smooth: 45, ...BRASS})
      for (const sx of [-1.42, -0.72, 0, 0.72, 1.42]) {
        const t = (sx + 1.45) / 2.9
        const base = 0.04 + 0.34 * Math.sin(t * PI)
        s.add('brass', tube([[sx, base, bz + dz], [sx, base + 0.68, bz + dz]], 0.024, {n: 8}), {smooth: 45, ...BRASS})
        if (Math.abs(sx) > 1.3) {
          s.add('lamp', ball(0.068, 2), {at: [sx, base + 0.75, bz + dz], smooth: 50, ...LANTERN_WARM})
        }
      }
    }
  }
}

function buildCourtArchway(s) {
  // Grand Tide Court welcoming stone-and-brass archway framing the exit into the park (z = 11.8)
  const az = 11.8
  for (const side of [-1, 1]) {
    s.add('stone', block(0.92, 3.65, 0.88, 0.04), {at: [side * 4.2, 1.82, az], ...TIDE_STONE})
    s.add('brass', block(1.0, 0.14, 0.96, 0.02), {at: [side * 4.2, 3.65, az], ...BRASS})
    s.add('stone', turned([[0.34, 0], [0.24, 0.42], [0, 0.56]], 8), {at: [side * 4.2, 3.72, az], smooth: 30, ...HULL_PATINA})
    s.add('lamp', ball(0.18, 2), {at: [side * 4.2, 4.38, az], smooth: 50, ...LANTERN_WARM})
  }
  // Sweeping brass-and-navy welcome arch lintel spanning between the far columns (cleanly visible under the keel!)
  const archPts = Array.from({length: 15}, (_, i) => {
    const t = i / 14
    return [-4.2 + t * 8.4, 3.6 + 0.92 * Math.sin(t * PI), az]
  })
  s.add('enamel', tube(archPts, 0.2, {n: 10, steps: 26}), {smooth: 45, ...DEEP_NAVY})
  s.add('brass', tube(archPts.map(([x, y, z]) => [x, y - 0.18, z]), 0.055, {n: 8, steps: 26}), {smooth: 45, ...GOLD_TRIM})
  // Crisp 3D lettering plaque hanging cleanly in the center window facing -z (toward incoming guests!)
  s.add('enamel', block(3.5, 0.68, 0.14, 0.025), {at: [0, 3.88, az - 0.12], ...DEEP_NAVY})
  s.add('brass', block(3.62, 0.06, 0.18, 0.01), {at: [0, 4.22, az - 0.12], ...GOLD_TRIM})
  s.add('brass', block(3.62, 0.06, 0.18, 0.01), {at: [0, 3.54, az - 0.12], ...GOLD_TRIM})
  const {geo, wide} = lettering('TIDE COURT', 0.36, 0.045, {thick: 0.24, thin: 0.13, gap: 0.13})
  const k = Math.min(1, 3.05 / Math.max(0.01, wide))
  s.add('lamp', geo.scale(k, 1, 1).rotateY(PI), {at: [0, 3.88 - 0.16, az - 0.21], ...LANTERN_WARM})

  // Distant Tide Court courtyard terrace & glowing turquoise tiered Spring Fountain beyond the archway (z = 12.2..16.8)
  s.add('stone', block(12.0, 0.22, 5.2, 0.02), {at: [0, -0.11, 14.8], ...TIDE_STONE})
  // Tiered Tide Court Spring Fountain at [0, 0, 14.8]
  s.add('stone', turned([[0, 0], [1.85, 0], [1.92, 0.45], [1.72, 0.48], [1.65, 0.24], [0, 0.24]], 20), {at: [0, 0, 14.8], smooth: 45, ...TIDE_STONE})
  s.add('lamp', turned([[0, 0], [1.62, 0], [1.62, 0.06], [0, 0.08]], 20), {at: [0, 0.28, 14.8], smooth: 45, ...AQUA_GLOW})
  s.add('brass', turned([[0.36, 0], [0.24, 0.65], [0.85, 0.92], [0.88, 1.04], [0.18, 1.05], [0.14, 1.55], [0.42, 1.72], [0, 1.78]], 16), {
    at: [0, 0.3, 14.8], smooth: 50, ...BRASS,
  })
  s.add('lamp', ball(0.24, 2).scale(1, 1.35, 1), {at: [0, 2.25, 14.8], smooth: 55, ...AQUA_GLOW})
}
