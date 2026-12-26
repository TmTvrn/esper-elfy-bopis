// Brush-Stroke Spirits for Ink Arcade:
// - Grand Brush Spirit floating before the Paper-Fold Mountain, sculpted with flowing iridescent ink-silk ribbons,
//   porcelain-ivory alien mask with a sweeping calligraphic slash, wide pleated sleeves, grand bamboo-brass calligraphy brush,
//   and orbiting luminous ink orbs & floating brush-stroke ribbons.
// - Companion Ink-Ribbon Spirit dancing near the northwest gallery carrying a glowing golden ink lantern-orb.
import {Set3, T, block, turned, slab, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {M} from './looks.mjs'

export const ready = true

const {sin, cos} = Math

export function build() {
  const s = new Set3('spirits')

  // ======================================================================== 1. GRAND BRUSH SPIRIT
  const grand = s.part('grandSpirit', [5.45, 3.85, -5.75])
  grand.rotation.y = -0.38

  // Swirling calligraphic ink-ribbon lower tail (thick at waist, tapering into a graceful whip-curl below)
  s.add(
    'silk',
    tube(
      [
        [0.62, -1.85, 0.16],
        [0.24, -1.48, 0.08],
        [-0.18, -1.05, -0.02],
        [-0.12, -0.45, 0.0],
        [0.0, 0.12, 0.0],
      ],
      t => 0.035 + 0.38 * t * (1.2 - 0.25 * t),
      {n: 12, steps: 26},
    ),
    {into: 'grandSpirit', smooth: 80, ...M.inkSilk},
  )

  // Secondary swirling ink-ribbon tendril spiraling around the tail
  s.add(
    'silk',
    tube(
      Array.from({length: 14}, (_, i) => {
        const t = i / 13,
          a = t * TAU * 1.45,
          r = 0.24 + 0.32 * sin(t * PI)
        return [r * cos(a), -1.55 + t * 2.1, r * sin(a)]
      }),
      t => 0.02 + 0.055 * sin(t * PI),
      {n: 8, steps: 28},
    ),
    {into: 'grandSpirit', smooth: 80, ...M.inkSilk},
  )

  // Layered flowing torso & pleated cloak
  s.add(
    'silk',
    turned([[0.36, -0.28], [0.34, 0.1], [0.46, 0.44], [0.28, 0.72], [0.14, 0.82]], 14),
    {into: 'grandSpirit', size: [1.0, 1.0, 0.74], smooth: 70, ...M.inkSilk},
  )
  // Glowing gold calligraphic obi belt & crossed robe lapel
  s.add('brass', ring(0.38, 0.045, {n: 20, m: 8}), {
    into: 'grandSpirit',
    at: [0, 0.0, 0],
    turn: [PI / 2, 0, 0],
    size: [1, 0.75, 1],
    smooth: 45,
    ...M.brassBright,
  })
  s.add('paper', tube([[0.25, 0.66, 0.25], [0.0, 0.34, 0.34], [-0.22, 0.04, 0.3]], 0.052, {n: 8}), {
    into: 'grandSpirit',
    smooth: 60,
    ...M.washi,
  })
  s.add('paper', tube([[-0.25, 0.66, 0.25], [0.02, 0.34, 0.33]], 0.052, {n: 8}), {
    into: 'grandSpirit',
    smooth: 60,
    ...M.washi,
  })

  // Sculpted alien porcelain-ivory mask backed by an ink-halo hood
  s.add('silk', ball(0.3, 2), {into: 'grandSpirit', at: [0, 1.08, -0.02], size: [0.96, 1.18, 0.96], smooth: 80, ...M.inkSilk})
  s.add('ivory', ball(0.26, 2), {into: 'grandSpirit', at: [0, 1.08, 0.1], size: [0.88, 1.16, 0.78], smooth: 80, ...M.mask})
  // Single sweeping calligraphic ink-brush slash across the porcelain mask
  s.add(
    'silk',
    tube([[-0.18, 1.18, 0.28], [0.0, 1.06, 0.32], [0.19, 1.02, 0.27]], t => 0.012 + 0.032 * sin(t * PI), {n: 6}),
    {into: 'grandSpirit', smooth: 70, ...M.inkSilk},
  )
  // Twin glowing golden spirit eyes tucked along the ink slash
  s.add('lamp', ball(0.03, 1), {into: 'grandSpirit', at: [-0.08, 1.11, 0.31], smooth: 60, ...M.lampGold})
  s.add('lamp', ball(0.026, 1), {into: 'grandSpirit', at: [0.09, 1.05, 0.31], smooth: 60, ...M.lampGold})
  // Brass crescent halo crest behind the head
  s.add('brass', ring(0.46, 0.024, {n: 24, m: 8, arc: PI * 1.35}), {
    into: 'grandSpirit',
    at: [0, 1.18, -0.14],
    turn: [0, 0, -PI * 0.18],
    smooth: 45,
    ...M.brassBright,
  })

  // Wide sweeping arms & pleated ink sleeves
  s.add('silk', tube([[-0.34, 0.58, 0.02], [-0.68, 0.74, 0.16], [-0.62, 1.14, 0.34]], t => 0.17 - 0.09 * t, {n: 10}), {
    into: 'grandSpirit',
    smooth: 75,
    ...M.inkSilk,
  })
  s.add('silk', tube([[0.34, 0.56, 0.02], [0.72, 0.34, 0.18], [0.58, 0.08, 0.38]], t => 0.17 - 0.08 * t, {n: 10}), {
    into: 'grandSpirit',
    smooth: 75,
    ...M.inkSilk,
  })
  // Hanging flared sleeve drapes
  for (const [sx, sy, sz, side] of [[-0.66, 0.65, 0.15, 1], [0.68, 0.26, 0.18, -1]]) {
    s.add(
      'silk',
      slab(
        [[-0.2, 0.14], [0.2, 0.08], [-0.14 * side, -0.78], [-0.36 * side, -0.52]],
        0.05,
        0.012,
      ),
      {into: 'grandSpirit', at: [sx, sy, sz], smooth: 0, ...M.inkSilk},
    )
  }

  // GRAND BAMBOO-AND-BRASS CALLIGRAPHY BRUSH held diagonally across the spirit
  // Bamboo shaft
  s.add('wood', tube([[-0.98, 1.62, 0.38], [0.96, -0.46, 0.44]], 0.064, {n: 10, straight: true}), {
    into: 'grandSpirit',
    smooth: 45,
    ...M.bamboo,
  })
  // Bamboo node rings
  for (const t of [0.18, 0.44, 0.72]) {
    s.add('brass', ring(0.072, 0.015, {n: 14, m: 6}), {
      into: 'grandSpirit',
      at: [-0.98 + 1.94 * t, 1.62 - 2.08 * t, 0.38 + 0.06 * t],
      turn: [PI / 2, 0, -0.74],
      smooth: 40,
      ...M.brass,
    })
  }
  // Cast brass ferrule collar
  s.add('brass', tube([[0.92, -0.42, 0.44], [1.1, -0.61, 0.45]], 0.115, {n: 12, straight: true}), {
    into: 'grandSpirit',
    smooth: 45,
    ...M.brassBright,
  })
  // Sculpted calligraphy bristle tuft (ivory upper bristles -> glowing molten vermilion-gold ink tip!)
  s.add(
    'ivory',
    tube([[1.08, -0.59, 0.45], [1.32, -0.88, 0.47], [1.56, -1.06, 0.48]], t => 0.135 * (1 - t * 0.7), {n: 12, steps: 10}),
    {into: 'grandSpirit', smooth: 80, ...M.mask},
  )
  s.add(
    'lamp',
    tube([[1.36, -0.91, 0.47], [1.66, -1.16, 0.49], [1.82, -1.24, 0.5]], t => 0.105 * (1 - t * 0.88), {n: 10, steps: 8}),
    {into: 'grandSpirit', smooth: 80, ...M.lampVermilion},
  )
  // Luminous ink trail curling away from the brush tip
  s.add(
    'lamp',
    tube(
      [
        [1.76, -1.2, 0.5],
        [2.05, -0.95, 0.62],
        [1.95, -0.45, 0.74],
        [1.55, -0.15, 0.78],
      ],
      t => 0.016 + 0.032 * sin(t * PI),
      {n: 8, steps: 18},
    ),
    {into: 'grandSpirit', smooth: 80, ...M.lampGold},
  )

  // Orbiting Luminous Ink Orbs around the Grand Brush Spirit
  const orbitRing = s.part('spiritOrbs', [5.45, 4.15, -5.75])
  const orbSpecs = [
    [0, 1.15, 0.55, M.lampGold, 0.11],
    [1.3, 1.25, -0.25, M.lampVermilion, 0.095],
    [2.6, 1.1, 0.35, M.lampCyan, 0.09],
    [4.0, 1.3, -0.45, M.lampGold, 0.085],
    [5.2, 1.05, 0.75, M.lampVermilion, 0.1],
  ]
  for (const [ang, rad, oy, lampMat, r] of orbSpecs) {
    const ox = rad * cos(ang),
      oz = rad * sin(ang)
    s.add('lamp', ball(r, 2), {into: 'spiritOrbs', at: [ox, oy, oz], smooth: 80, ...lampMat})
    s.add('brass', ring(r * 1.45, 0.012, {n: 16, m: 6}), {
      into: 'spiritOrbs',
      at: [ox, oy, oz],
      turn: [0.6, ang, 0.3],
      smooth: 40,
      ...M.brassBright,
    })
  }

  // ======================================================================== 2. COMPANION INK-RIBBON SPIRIT
  // Dancing near the northwest Paper-Fold Gallery at [2.85, 3.85, -6.1]
  const comp = s.part('companionSpirit', [2.85, 3.85, -6.1])
  comp.rotation.y = 0.42

  // Swirling calligraphic ribbon body
  s.add(
    'silk',
    tube(
      [
        [-0.45, -1.25, -0.1],
        [-0.12, -0.9, 0.05],
        [0.14, -0.45, 0.08],
        [0.0, 0.05, 0.0],
        [-0.04, 0.42, 0.02],
      ],
      t => 0.03 + 0.24 * t * (1.25 - 0.35 * t),
      {n: 10, steps: 20},
    ),
    {into: 'companionSpirit', smooth: 80, ...M.inkSilk},
  )
  // Origami diamond crest (vermilion & brass) + smooth ivory half-mask
  s.add('ivory', ball(0.2, 2), {into: 'companionSpirit', at: [0, 0.68, 0.04], size: [0.9, 1.1, 0.85], smooth: 80, ...M.mask})
  s.add('enamel', slab([[0, 0], [0.24, 0.22], [0, 0.54], [-0.24, 0.22]], 0.045, 0.008), {
    into: 'companionSpirit',
    at: [0, 0.78, -0.06],
    smooth: 0,
    ...M.vermilion,
  })
  s.add('brass', ring(0.28, 0.016, {n: 18, m: 6}), {
    into: 'companionSpirit',
    at: [0, 0.82, -0.08],
    smooth: 40,
    ...M.brassBright,
  })
  s.add('lamp', ball(0.025, 1), {into: 'companionSpirit', at: [-0.07, 0.7, 0.2], smooth: 60, ...M.lampCyan})
  s.add('lamp', ball(0.025, 1), {into: 'companionSpirit', at: [0.07, 0.7, 0.2], smooth: 60, ...M.lampCyan})
  // Ribbon arms cradling a glowing golden ink-lantern orb
  s.add('silk', tube([[-0.22, 0.34, 0.02], [-0.36, 0.16, 0.26], [-0.14, 0.06, 0.4]], 0.048, {n: 8}), {
    into: 'companionSpirit',
    smooth: 75,
    ...M.inkSilk,
  })
  s.add('silk', tube([[0.22, 0.34, 0.02], [0.36, 0.16, 0.26], [0.14, 0.06, 0.4]], 0.048, {n: 8}), {
    into: 'companionSpirit',
    smooth: 75,
    ...M.inkSilk,
  })
  s.add('lamp', ball(0.14, 2), {into: 'companionSpirit', at: [0, 0.06, 0.42], smooth: 80, ...M.lampGold})
  s.add('brass', ring(0.2, 0.015, {n: 18, m: 6}), {
    into: 'companionSpirit',
    at: [0, 0.06, 0.42],
    turn: [0.4, 0.3, 0],
    smooth: 40,
    ...M.brassBright,
  })

  return {
    group: s.finish(),
    tick(t) {
      grand.position.y = 3.85 + 0.14 * sin(t * 0.9)
      grand.rotation.z = 0.045 * sin(t * 0.7)
      orbitRing.rotation.y = t * 0.35
      orbitRing.position.y = 3.85 + 0.1 * sin(t * 1.1)
      comp.position.y = 3.7 + 0.12 * sin(t * 1.15 + 1.4)
      comp.rotation.z = -0.05 * sin(t * 0.85 + 0.7)
    },
  }
}
