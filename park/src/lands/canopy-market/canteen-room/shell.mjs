// Architectural shell of Sky Canteen & Melt House: patterned terrazzo floor, open kitchen line
// & exhaust hood along x = -2.2, Canopy Market ceiling timber beams, and sculpted brioche pendants.
import {Set3, block, turned, tube, ball, ring, PI} from '../../../style/pbr/kit.mjs'
import {
  BRASS, BUN_GOLD, CHROME, CREAM, DARK_STEEL, DEEP_PLUM, GOLD_TRIM, HOT_PINK,
  INK_PLUM, JELLY_PINK, LETTUCE, LILAC, LIME_GLOW, PATTY, RUBY_RED, SOUR_LIME,
  STEEL, TIMBER, VIOLET, WARM_GLOW,
} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('shell')
  buildFloor(s)
  buildBackWallAndKitchen(s)
  buildCeilingAndPendants(s)
  return {group: s.finish()}
}

function buildFloor(s) {
  // Base terrazzo slab
  s.add('stone', block(11.6, 0.16, 12.6, 0.02), {at: [2.6, -0.08, 0.5], a: '#e6d8c4', b: '#a89680', c: '#f8f0e2', rough: 0.62})
  // Kitchen service floor strip behind counters (darker slate tile)
  s.add('stone', block(2.2, 0.02, 11.4, 0.004), {at: [-1.2, 0.008, 0.4], a: '#464a5c', b: '#262834', c: '#747a8e', rough: 0.58})
  // Warm plum & cream checkerboard walkway runner in front of the counters (x = 0.6..2.0)
  for (let iz = 0; iz < 14; iz++) {
    const z = -4.5 + iz * 0.72
    s.add('stone', block(1.26, 0.014, 0.68, 0.003), {
      at: [1.22, 0.005, z],
      ...(iz % 2 ? {a: '#f0e2cc', b: '#baa890', c: '#fff8ea', rough: 0.56} : {a: '#d8c4b4', b: '#9c8678', c: '#f2e4d8', rough: 0.6}),
    })
  }
  // Inlaid brass floor guide strips bordering the queue lane
  for (const x of [0.56, 1.88, 3.65]) {
    s.add('brass', block(0.045, 0.016, 10.6, 0.004), {at: [x, 0.006, 0.45], ...BRASS})
  }
  // Subtle plum accent diamond tiles in the dining apron (x = 3.8..7.4)
  for (let ix = 0; ix < 3; ix++) {
    for (let iz = 0; iz < 5; iz++) {
      s.add('stone', block(0.42, 0.012, 0.42, 0.003), {
        at: [4.4 + ix * 1.15, 0.005, -3.2 + iz * 1.8],
        turn: [0, PI / 4, 0],
        a: '#563676', b: '#2c1844', c: '#8662aa', rough: 0.55,
      })
    }
  }
}

function buildBackWallAndKitchen(s) {
  // Main back architectural wall (x = -2.35, spans z = -5.6..6.6, height 5.0)
  s.add('stone', block(0.32, 5.1, 12.4, 0.02), {at: [-2.36, 2.55, 0.5], a: '#3a2258', b: '#1c0e32', c: '#66468e', rough: 0.62})
  // Warm cream upper cornice & wainscoting bands
  s.add('enamel', block(0.08, 0.16, 12.2, 0.015), {at: [-2.18, 4.65, 0.5], ...CREAM})
  s.add('brass', block(0.06, 0.05, 12.2, 0.01), {at: [-2.16, 4.54, 0.5], ...BRASS})
  // South & North return wing walls with warm cream wainscot rail & brass sconces
  s.add('stone', block(2.6, 5.0, 0.28, 0.02), {at: [-1.1, 2.5, -5.55], a: '#462866', b: '#22103a', c: '#74509a', rough: 0.6})
  s.add('stone', block(2.6, 5.0, 0.28, 0.02), {at: [-1.1, 2.5, 6.45], a: '#462866', b: '#22103a', c: '#74509a', rough: 0.6})
  for (const [wz, dir] of [[-5.38, 1], [6.28, -1]]) {
    s.add('brass', block(2.4, 0.06, 0.06, 0.01), {at: [-1.1, 1.12, wz], ...BRASS})
    s.add('enamel', block(2.4, 0.14, 0.05, 0.01), {at: [-1.1, 4.62, wz], ...CREAM})
    // Warm brass wall sconce lantern on each wing wall
    s.add('brass', turned([[0.09, 0], [0.06, 0.08], [0.03, 0.16]], 10), {at: [-0.8, 2.35, wz + dir * 0.04], turn: [dir * PI / 2, 0, 0], smooth: 45, ...GOLD_TRIM})
    s.add('lamp', ball(0.11, 2).scale(0.85, 1.25, 0.85), {at: [-0.8, 2.52, wz + dir * 0.14], smooth: 50, ...WARM_GLOW})
  }
  // North terrace brass balustrade & lush alien planter framing the open left sky edge (z = 6.25, x = 0.4..5.4)
  s.add('enamel', block(5.4, 0.14, 0.22, 0.02), {at: [2.8, 0.07, 6.25], ...DEEP_PLUM})
  s.add('brass', block(5.4, 0.07, 0.12, 0.015), {at: [2.8, 1.04, 6.25], ...GOLD_TRIM})
  for (let i = 0; i < 6; i++) {
    const bx = 0.45 + i * 0.94
    s.add('brass', turned([[0.045, 0], [0.035, 0.95]], 10), {at: [bx, 0.1, 6.25], smooth: 45, ...BRASS})
    if (i < 5) {
      s.add('brass', ring(0.24, 0.018, {n: 16, m: 6}), {at: [bx + 0.47, 0.58, 6.25], smooth: 45, ...GOLD_TRIM})
    }
  }
  // North terrace corner column, scalloped plum valance & hanging brass festoon lanterns along z = 6.25
  s.add('enamel', turned([[0.18, 0], [0.15, 0.25], [0.13, 4.6], [0.18, 4.82]], 14), {at: [5.45, 0, 6.25], smooth: 45, ...DEEP_PLUM})
  s.add('brass', ring(0.165, 0.025, {n: 16, m: 6}), {at: [5.45, 1.08, 6.25], turn: [PI / 2, 0, 0], smooth: 45, ...GOLD_TRIM})
  s.add('brass', ring(0.175, 0.025, {n: 16, m: 6}), {at: [5.45, 4.58, 6.25], turn: [PI / 2, 0, 0], smooth: 45, ...GOLD_TRIM})
  s.add('enamel', block(5.4, 0.26, 0.14, 0.02), {at: [2.8, 4.56, 6.25], ...INK_PLUM})
  s.add('brass', block(5.4, 0.045, 0.16, 0.008), {at: [2.8, 4.42, 6.25], ...GOLD_TRIM})
  for (let i = 0; i < 3; i++) {
    const lx = 1.15 + i * 1.65
    s.add('brass', tube([[lx, 4.42, 6.25], [lx, 3.92, 6.25]], 0.015, {n: 6}), {smooth: 40, ...GOLD_TRIM})
    s.add('lamp', ball(0.11, 2).scale(0.95, 1.15, 0.95), {at: [lx, 3.82, 6.25], smooth: 50, ...WARM_GLOW})
  }
  // Sculpted alien canopy planter beside the north balustrade (x = 1.1, z = 5.85)
  s.add('enamel', turned([[0.22, 0], [0.3, 0.36], [0.34, 0.44], [0.28, 0.46]], 14), {at: [1.1, 0, 5.85], smooth: 45, ...RUBY_RED})
  s.add('brass', ring(0.32, 0.018, {n: 18, m: 6}), {at: [1.1, 0.42, 5.85], turn: [PI / 2, 0, 0], smooth: 45, ...GOLD_TRIM})
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * PI * 2
    s.add('leaf', block(0.14, 0.42, 0.04, 0.015), {
      at: [1.1 + Math.cos(a) * 0.16, 0.62, 5.85 + Math.sin(a) * 0.16],
      turn: [Math.sin(a) * 0.45, -a, Math.cos(a) * 0.45], ...LETTUCE,
    })
  }
  s.add('lamp', ball(0.085, 2), {at: [1.1, 0.86, 5.85], smooth: 50, a: '#ff8ad4', b: '#b83288', c: '#ffe0f4', k: [1.35, 0, 0, 0]})

  // Brass pilasters framing the three zones (Jelly Milk / Melt House / Dripburger)
  for (const z of [-4.4, -2.45, -0.3, 4.45]) {
    s.add('enamel', block(0.24, 4.85, 0.2, 0.025), {at: [-2.12, 2.42, z], ...DEEP_PLUM})
    s.add('brass', block(0.26, 0.12, 0.22, 0.015), {at: [-2.12, 0.08, z], ...BRASS})
    s.add('brass', block(0.26, 0.1, 0.22, 0.015), {at: [-2.12, 4.45, z], ...BRASS})
  }

  // ---- Melt House & Jelly Milk tiled back-wall alcoves (z = -4.3..-0.4) ----
  // Melt House ruby-cream arch alcove (z = -2.35..-0.4)
  s.add('enamel', block(0.08, 3.2, 1.82, 0.02), {at: [-2.18, 1.65, -1.38], ...RUBY_RED})
  s.add('brass', block(0.12, 0.07, 1.88, 0.015), {at: [-2.16, 3.26, -1.38], ...GOLD_TRIM})
  // Framed sculptural cone medallion art in the upper Melt House alcove (y = 2.68)
  s.add('brass', ring(0.42, 0.032, {n: 24, m: 8}), {at: [-2.12, 2.68, -1.38], turn: [0, PI / 2, 0], smooth: 50, ...GOLD_TRIM})
  s.add('enamel', turned([[0.39, 0], [0.39, 0.03], [0, 0.03]], 20), {at: [-2.14, 2.68, -1.38], turn: [0, 0, -PI / 2], smooth: 45, ...CREAM})
  s.add('wood', turned([[0.01, 0], [0.11, 0.34], [0, 0.34]], 10), {at: [-2.08, 2.38, -1.38], smooth: 40, a: '#d69c52', b: '#82521e', c: '#f6cb86', rough: 0.6})
  s.add('enamel', ball(0.12, 2).scale(0.65, 0.9, 1.05), {at: [-2.08, 2.77, -1.38], smooth: 55, ...JELLY_PINK})
  s.add('enamel', ball(0.085, 2).scale(0.65, 0.9, 1.0), {at: [-2.08, 2.9, -1.38], smooth: 55, ...SOUR_LIME})
  // Illuminated waffle-cone & sundae shelf in Melt House alcove
  for (const y of [1.45, 2.02]) {
    s.add('wood', block(0.32, 0.055, 1.66, 0.012), {at: [-2.02, y, -1.38], ...CREAM})
    s.add('brass', block(0.34, 0.02, 1.68, 0.005), {at: [-2.01, y - 0.03, -1.38], ...BRASS})
  }
  // Stacked sugar cones & flavor syrup jars on Melt House back shelves
  for (let i = 0; i < 5; i++) {
    const z = -2.02 + i * 0.32
    s.add('wood', turned([[0.055, 0], [0.02, 0.16], [0, 0.22]], 10), {at: [-1.96, 1.48, z], smooth: 40, ...{a: '#e2a858', b: '#8e5a20', c: '#ffe09a', rough: 0.6}})
    s.add('glass', turned([[0.045, 0], [0.048, 0.14], [0.026, 0.18], [0.032, 0.21]], 10), {
      at: [-1.96, 2.05, z], smooth: 45,
      ...([HOT_PINK, SOUR_LIME, LILAC, BUN_GOLD, RUBY_RED][i]),
    })
  }
  // Jelly Milk pastel lilac-and-cream back alcove (z = -4.3..-2.55)
  s.add('enamel', block(0.08, 3.2, 1.66, 0.02), {at: [-2.18, 1.65, -3.42], ...LILAC})
  s.add('enamel', block(0.1, 0.08, 1.72, 0.015), {at: [-2.16, 3.26, -3.42], ...JELLY_PINK})
  // Framed pastel parfait medallion in upper Jelly Milk alcove (y = 2.68)
  s.add('enamel', ring(0.38, 0.03, {n: 22, m: 8}), {at: [-2.12, 2.68, -3.42], turn: [0, PI / 2, 0], smooth: 50, ...JELLY_PINK})
  s.add('enamel', turned([[0.35, 0], [0.35, 0.03], [0, 0.03]], 20), {at: [-2.14, 2.68, -3.42], turn: [0, 0, -PI / 2], smooth: 45, ...CREAM})
  s.add('enamel', turned([[0.08, 0], [0.12, 0.24], [0, 0.24]], 12), {at: [-2.08, 2.48, -3.42], smooth: 45, ...JELLY_PINK})
  s.add('enamel', ball(0.1, 2).scale(0.6, 0.85, 1.05), {at: [-2.08, 2.76, -3.42], smooth: 50, ...CREAM})
  s.add('enamel', block(0.08, 0.08, 0.08, 0.015), {at: [-2.07, 2.86, -3.42], turn: [0.4, 0.5, 0.2], ...RUBY_RED})
  for (const y of [1.5, 2.04]) {
    s.add('enamel', block(0.32, 0.05, 1.5, 0.012), {at: [-2.02, y, -3.42], ...CREAM})
    for (let i = 0; i < 4; i++) {
      const z = -3.95 + i * 0.35
      s.add('enamel', turned([[0.04, 0], [0.06, 0.14], [0.055, 0.18], [0, 0.18]], 10), {
        at: [-1.96, y + 0.03, z], smooth: 45,
        ...(i % 2 ? JELLY_PINK : {a: '#88ece4', b: '#329698', c: '#d8fffa', rough: 0.38}),
      })
    }
  }

  // ---- Dripburger Open Kitchen Line (z = -0.1..4.35) ----
  // Brushed steel splashback
  s.add('brass', block(0.06, 1.25, 4.4, 0.01), {at: [-2.18, 1.68, 2.12], ...STEEL})
  // Warm lit ticket rail + paper order tickets
  s.add('lamp', block(0.12, 0.065, 4.15, 0.012), {at: [-2.1, 1.96, 2.12], ...WARM_GLOW})
  for (let i = 0; i < 8; i++) {
    s.add('cloth', block(0.025, 0.24, 0.22, 0.004), {
      at: [-2.02, 1.78, 0.25 + i * 0.48],
      ...(i % 2 ? CREAM : {a: '#ffe4ef', b: '#c49cb0', c: '#fff8fb', rough: 0.7}),
    })
  }
  // Griddle cabinet (z = -0.05..1.4) with 6 sizzling plant patties & warm hearth glow
  s.add('brass', block(0.56, 0.88, 1.44, 0.02), {at: [-1.88, 0.44, 0.68], ...STEEL})
  s.add('brass', block(0.58, 0.07, 1.46, 0.012), {at: [-1.88, 0.91, 0.68], ...DARK_STEEL})
  s.add('lamp', block(0.05, 0.24, 1.05, 0.01), {at: [-1.59, 0.42, 0.68], a: '#ff9634', b: '#a8440c', c: '#ffe088', k: [1.4, 0, 0, 0]})
  for (let i = 0; i < 6; i++) {
    s.add('wood', turned([[0.095, 0], [0.095, 0.045], [0.08, 0.052], [0, 0.052]], 10), {
      at: [-1.96 + 0.22 * (i % 2), 0.945, 0.28 + 0.38 * Math.floor(i / 2)], smooth: 35, ...PATTY,
    })
  }
  // Twin fryers (z = 1.55..2.55) with golden glow & twist-fry baskets
  for (const z of [1.78, 2.32]) {
    s.add('brass', block(0.54, 0.9, 0.48, 0.018), {at: [-1.88, 0.45, z], ...STEEL})
    s.add('lamp', block(0.4, 0.04, 0.36, 0.008), {at: [-1.88, 0.91, z], a: '#ff9c38', b: '#b85410', c: '#ffe48c', k: [1.3, 0, 0, 0]})
    s.add('brass', block(0.28, 0.08, 0.28, 0.01), {at: [-1.84, 0.97, z], ...DARK_STEEL})
    for (let k = 0; k < 3; k++) {
      s.add('wood', block(0.11, 0.045, 0.055, 0.012), {at: [-1.84, 1.03, z - 0.07 + k * 0.07], turn: [0.1, k * 0.6, 0.2], ...BUN_GOLD})
    }
  }
  // Assembly prep station (z = 2.7..4.05) with colorful ingredient tubs
  s.add('brass', block(0.54, 0.9, 1.32, 0.018), {at: [-1.88, 0.45, 3.38], ...STEEL})
  s.add('enamel', block(0.56, 0.05, 1.34, 0.01), {at: [-1.88, 0.92, 3.38], ...CREAM})
  ;[LETTUCE, HOT_PINK, PATTY, BUN_GOLD, LILAC].forEach((mat, i) => {
    s.add('enamel', block(0.36, 0.12, 0.2, 0.014), {at: [-1.88, 1.0, 2.86 + i * 0.25], ...mat})
  })

  // Juice carton shelf (z = 0.0..2.05) + recessed pass-through window frame (z = 2.15..4.05)
  s.add('enamel', block(0.38, 0.06, 2.02, 0.012), {at: [-1.98, 1.44, 1.02], ...CREAM})
  for (let i = 0; i < 4; i++) {
    const z = 0.28 + i * 0.48
    const mat = [JELLY_PINK, LILAC, BUN_GOLD, SOUR_LIME][i]
    s.add('enamel', block(0.34, 0.34, 0.34, 0.016), {at: [-1.96, 1.64, z], ...mat})
    s.add('enamel', block(0.18, 0.08, 0.34, 0.01), {at: [-1.96, 1.84, z], ...mat})
    s.add('enamel', ball(0.068, 1).scale(0.35, 1, 1), {at: [-1.79, 1.64, z], smooth: 40, ...([RUBY_RED, VIOLET, HOT_PINK, CHROME][i])})
  }
  // Pass-through window frame behind the cyclops cook (z = 2.12..4.04)
  s.add('enamel', block(0.16, 1.06, 0.12, 0.015), {at: [-1.68, 1.65, 2.12], ...DEEP_PLUM})
  s.add('enamel', block(0.16, 1.06, 0.12, 0.015), {at: [-1.68, 1.65, 4.04], ...DEEP_PLUM})
  s.add('enamel', block(0.16, 0.12, 2.04, 0.015), {at: [-1.68, 2.13, 3.08], ...DEEP_PLUM})
  s.add('enamel', block(0.06, 0.05, 1.86, 0.008), {at: [-1.64, 2.07, 3.08], ...CREAM})

  // Stepped brushed-steel exhaust hood & warm brass-bezel under-hood lights (z = -0.18..4.36)
  s.add('brass', block(1.24, 0.46, 4.54, 0.025), {at: [-1.58, 2.48, 2.09], ...STEEL})
  s.add('enamel', block(1.14, 0.1, 4.42, 0.018), {at: [-1.62, 2.75, 2.09], ...INK_PLUM})
  s.add('enamel', block(1.3, 0.14, 4.58, 0.02), {at: [-1.56, 2.24, 2.09], ...CREAM})
  s.add('brass', block(0.06, 0.045, 4.6, 0.008), {at: [-0.91, 2.24, 2.09], ...CHROME})
  for (const z of [0.55, 1.95, 3.35]) {
    s.add('brass', block(0.46, 0.03, 0.72, 0.006), {at: [-1.26, 2.16, z], ...BRASS})
    s.add('lamp', block(0.38, 0.025, 0.64, 0.005), {at: [-1.26, 2.148, z], ...WARM_GLOW})
  }
  // Exhaust flue rising to ceiling with glowing lime collar
  s.add('brass', block(0.76, 2.1, 1.24, 0.025), {at: [-1.8, 3.84, 2.09], ...STEEL})
  s.add('lamp', block(0.8, 0.11, 1.28, 0.015), {at: [-1.8, 4.26, 2.09], ...LIME_GLOW})
}

function buildCeilingAndPendants(s) {
  // Architectural timber & brass canopy ceiling ribs spanning east from back wall
  s.add('wood', block(10.6, 0.22, 12.2, 0.02), {at: [2.8, 4.98, 0.5], a: '#34204c', b: '#180c28', c: '#543878', rough: 0.68})
  for (let i = 0; i < 6; i++) {
    const z = -4.6 + i * 2.04
    s.add('wood', block(10.2, 0.24, 0.22, 0.025), {at: [2.8, 4.76, z], ...TIMBER})
    s.add('brass', block(10.2, 0.04, 0.25, 0.008), {at: [2.8, 4.64, z], ...BRASS})
  }
  // Longitudinal brass purlin rails
  for (const x of [0.4, 2.8, 5.4]) {
    s.add('brass', block(0.16, 0.16, 11.8, 0.02), {at: [x, 4.82, 0.5], ...DEEP_PLUM})
  }

  // Sculpted Brioche-Bun Pendant Lanterns hanging cleanly above sightlines over queue & dining edge
  const pendants = [
    [3.15, 3.82, -2.55],
    [3.25, 3.88, 1.05],
    [3.15, 3.76, 4.35],
    [5.4, 3.68, -1.5],
    [5.4, 3.68, 2.15],
  ]
  for (const [px, py, pz] of pendants) {
    // Suspension brass rod & ceiling rose
    s.add('brass', tube([[px, 4.78, pz], [px, py + 0.32, pz]], 0.022, {n: 8}), {smooth: 45, ...BRASS})
    s.add('brass', turned([[0.12, 0], [0.09, 0.05], [0.04, 0.07], [0, 0.07]], 12), {at: [px, 4.72, pz], smooth: 45, ...GOLD_TRIM})
    // Molded golden brioche-bun dome shade
    s.add('enamel', turned([
      [0.42, 0], [0.44, 0.06], [0.4, 0.16], [0.3, 0.25], [0.15, 0.31], [0, 0.33],
    ], 18), {at: [px, py, pz], smooth: 55, ...BUN_GOLD})
    // Brass rim ring & glowing warm inner diffuser orb
    s.add('brass', ring(0.425, 0.022, {n: 20, m: 8}), {at: [px, py, pz], turn: [PI / 2, 0, 0], smooth: 50, ...GOLD_TRIM})
    s.add('lamp', ball(0.21, 2).scale(1.15, 0.55, 1.15), {at: [px, py - 0.02, pz], smooth: 55, ...WARM_GLOW})
    // Cute golden sesame seeds dotting the dome crown
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * PI * 2 + 0.3
      s.add('enamel', ball(0.025, 1).scale(1.4, 0.55, 0.8), {
        at: [px + 0.22 * Math.cos(a), py + 0.26, pz + 0.22 * Math.sin(a)],
        turn: [0, -a, -0.45], smooth: 40, ...CREAM,
      })
    }
  }
}
