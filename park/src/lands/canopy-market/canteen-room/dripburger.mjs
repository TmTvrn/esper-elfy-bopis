// Dripburger counter (z = -0.25..4.35, facing +x), hero House Stack burger pedestal,
// fizz cups, glowing cyan order readers, and the cheerful Cyclops Cook in the pass window.
import {Set3, block, turned, tube, ball, ring, PI} from '../../../style/pbr/kit.mjs'
import {
  BRASS, BUN_GOLD, CHEESE, CHERRY, CHROME, CREAM, CYAN_GLOW, DEEP_PLUM,
  GOLD_TRIM, HOT_PINK, INK_PLUM, LETTUCE, PATTY, RUBY_RED, SKIN_CYAN,
  SOUR_LIME, STEEL, VIOLET,
} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('dripburger')
  buildCounter(s)
  buildCounterDisplays(s)
  buildCyclopsCook(s)
  return {group: s.finish()}
}

export function addHeroBurger(s, [x, y, z], sc = 1) {
  const at = dy => [x, y + dy * sc, z]
  // Bottom golden bun
  s.add('wood', turned([
    [0.14 * sc, 0], [0.18 * sc, 0.03 * sc], [0.185 * sc, 0.065 * sc], [0.16 * sc, 0.08 * sc],
  ], 14), {at: at(0), smooth: 45, ...BUN_GOLD})
  // Crisp ruffled lettuce skirt (6 overlapping scalloped leaves)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2
    s.add('leaf', ball(0.065 * sc, 1).scale(1.5, 0.35, 1.2), {
      at: [x + Math.cos(a) * 0.135 * sc, y + 0.088 * sc, z + Math.sin(a) * 0.135 * sc],
      turn: [0.18 * Math.sin(a), a, 0.18 * Math.cos(a)], smooth: 40, ...LETTUCE,
    })
  }
  // Thick seared plant patty #1
  s.add('wood', turned([
    [0.165 * sc, 0], [0.175 * sc, 0.03 * sc], [0.165 * sc, 0.062 * sc],
  ], 14), {at: at(0.095), smooth: 40, ...PATTY})
  // Melted cheddar square with drooping corners
  s.add('enamel', block(0.32 * sc, 0.022 * sc, 0.32 * sc, 0.008 * sc), {
    at: at(0.162), turn: [0, 0.4, 0], smooth: 35, ...CHEESE,
  })
  // Beet/tomato slices
  s.add('enamel', turned([[0.155 * sc, 0], [0.155 * sc, 0.028 * sc]], 12), {
    at: at(0.175), smooth: 40, ...HOT_PINK,
  })
  // Second seared patty + cheddar
  s.add('wood', turned([
    [0.16 * sc, 0], [0.17 * sc, 0.028 * sc], [0.16 * sc, 0.056 * sc],
  ], 14), {at: at(0.205), smooth: 40, ...PATTY})
  s.add('enamel', block(0.3 * sc, 0.02 * sc, 0.3 * sc, 0.008 * sc), {
    at: at(0.268), turn: [0, -0.35, 0], smooth: 35, ...CHEESE,
  })
  // Domed brioche top bun + sesame seeds
  s.add('wood', turned([
    [0.175 * sc, 0], [0.19 * sc, 0.035 * sc], [0.165 * sc, 0.085 * sc], [0.1 * sc, 0.125 * sc], [0.02 * sc, 0.14 * sc],
  ], 16), {at: at(0.28), smooth: 55, ...BUN_GOLD})
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * PI * 2 + 0.25
    const r = (i === 0 ? 0.04 : 0.105) * sc
    const dy = (i === 0 ? 0.415 : 0.382) * sc
    s.add('enamel', ball(0.015 * sc, 1).scale(1.5, 0.55, 0.8), {
      at: [x + Math.cos(a) * r, y + dy, z + Math.sin(a) * r],
      turn: [0, -a, -0.35], smooth: 40, ...CREAM,
    })
  }
}

function buildCounter(s) {
  // Recessed dark plum toe-kick plinth & brushed steel kickplate rail
  s.add('enamel', block(0.82, 0.12, 4.56, 0.015), {at: [0.0, 0.06, 2.05], ...DEEP_PLUM})
  s.add('brass', block(0.03, 0.05, 4.2, 0.006), {at: [0.42, 0.06, 2.05], ...STEEL})
  // Cherry-red enameled counter body (z = -0.25..4.35)
  s.add('enamel', block(0.94, 0.88, 4.6, 0.025), {at: [0.0, 0.56, 2.05], ...CHERRY})
  // Sculpted cream countertop slab + chrome bullnose front lip
  s.add('enamel', block(1.08, 0.13, 4.74, 0.028), {at: [0.06, 1.06, 2.05], ...CREAM})
  s.add('brass', block(1.1, 0.03, 4.76, 0.01), {at: [0.06, 1.055, 2.05], ...CHROME})
  // Recessed lime & violet checkerboard skirt framed in dark plum (front +x face)
  s.add('enamel', block(0.05, 0.34, 4.08, 0.01), {at: [0.47, 0.28, 2.05], ...INK_PLUM})
  for (let i = 0; i < 20; i++) {
    for (let j = 0; j < 2; j++) {
      s.add('enamel', block(0.035, 0.135, 0.19, 0.004), {
        at: [0.485, 0.21 + j * 0.14, 0.15 + i * 0.2],
        ...((i + j) % 2 ? SOUR_LIME : VIOLET),
      })
    }
  }
  // Sculpted sour-lime zig-zag valance teeth along the upper counter cove
  s.add('enamel', block(0.06, 0.055, 4.18, 0.01), {at: [0.47, 0.96, 2.05], ...SOUR_LIME})
  for (let i = 0; i < 9; i++) {
    s.add('enamel', block(0.05, 0.14, 0.14, 0.01), {
      at: [0.49, 0.94, 0.25 + i * 0.45], turn: [PI / 4, 0, 0], ...SOUR_LIME,
    })
  }
}

function buildCounterDisplays(s) {
  // Stacked colorful serving trays at south end of counter (z = 0.2)
  const trayMats = [RUBY_RED, HOT_PINK, SOUR_LIME, BUN_GOLD]
  trayMats.forEach((mat, i) => {
    s.add('enamel', block(0.38, 0.038, 0.52, 0.01), {at: [0.04, 1.145 + i * 0.042, 0.2], ...mat})
  })
  // Dual glowing cyan guest POS order readers (z = 0.85, 3.5)
  for (const z of [0.85, 3.5]) {
    s.add('enamel', block(0.28, 0.08, 0.32, 0.015), {at: [-0.02, 1.16, z], ...DEEP_PLUM})
    s.add('enamel', block(0.18, 0.24, 0.3, 0.015), {at: [-0.04, 1.31, z], turn: [0, 0, -0.22], ...DEEP_PLUM})
    s.add('lamp', block(0.03, 0.18, 0.24, 0.006), {at: [0.05, 1.32, z], turn: [0, 0, -0.22], ...CYAN_GLOW})
  }
  // Hero House Stack Burger on a brass-rimmed pedestal cake stand (z = 2.95)
  s.add('brass', turned([[0.18, 0], [0.15, 0.03], [0.08, 0.05], [0.075, 0.18], [0.22, 0.22], [0.23, 0.25]], 16), {
    at: [-0.04, 1.12, 2.95], smooth: 50, ...GOLD_TRIM,
  })
  s.add('enamel', turned([[0.21, 0], [0.21, 0.025]], 16), {at: [-0.04, 1.37, 2.95], smooth: 45, ...CREAM})
  addHeroBurger(s, [-0.04, 1.39, 2.95], 1.18)

  // Two bright Fizz Cups with domed lids & bent straws (z = 1.45, 1.8)
  for (const [z, mat] of [[1.45, SOUR_LIME], [1.8, HOT_PINK]]) {
    s.add('enamel', turned([[0.065, 0], [0.095, 0.24], [0.102, 0.25]], 14), {at: [0.08, 1.125, z], smooth: 45, ...mat})
    s.add('enamel', turned([[0.1, 0], [0.095, 0.035], [0.055, 0.07], [0.02, 0.08]], 14), {at: [0.08, 1.37, z], smooth: 50, ...CREAM})
    s.add('enamel', tube([[0.08, 1.43, z], [0.08, 1.54, z], [0.15, 1.59, z + 0.02]], 0.013, {n: 6}), {smooth: 45, ...CREAM})
  }
}

function buildCyclopsCook(s) {
  // Adorable cyan Cyclops Cook waving from the open pass-through window (x = -1.65, z = 2.75)
  const cx = -1.55, cy = 1.12, cz = 2.75
  // Pink chef coat torso & crisp cream apron
  s.add('cloth', turned([[0.22, 0], [0.25, 0.18], [0.21, 0.42], [0.14, 0.5]], 14), {at: [cx, cy, cz], smooth: 50, ...HOT_PINK})
  s.add('cloth', block(0.08, 0.34, 0.28, 0.018), {at: [cx + 0.2, cy + 0.22, cz], smooth: 40, ...CREAM})
  // Rounded cyan alien head
  s.add('skin', ball(0.22, 3).scale(0.95, 0.92, 1.1), {at: [cx, cy + 0.66, cz], smooth: 60, ...SKIN_CYAN})
  // Big expressive cyclops eye (cream sclera, dark plum pupil, bright white catchlight)
  s.add('enamel', ball(0.115, 2).scale(0.55, 1, 1), {at: [cx + 0.19, cy + 0.67, cz], smooth: 55, ...CREAM})
  s.add('enamel', ball(0.072, 2).scale(0.5, 1, 1), {at: [cx + 0.235, cy + 0.67, cz + 0.01], smooth: 55, ...DEEP_PLUM})
  s.add('lamp', ball(0.022, 1), {at: [cx + 0.26, cy + 0.71, cz - 0.025], smooth: 45, a: '#ffffff', b: '#d8f8ff', c: '#ffffff', k: [1.5, 0, 0, 0]})
  // Cheerful smile
  s.add('enamel', tube([[cx + 0.2, cy + 0.54, cz - 0.07], [cx + 0.22, cy + 0.51, cz], [cx + 0.2, cy + 0.54, cz + 0.07]], 0.014, {n: 5}), {smooth: 45, ...DEEP_PLUM})
  // Twin antennae with glowing pink bobbles + jaunty miniature chef toque!
  for (const side of [-1, 1]) {
    s.add('skin', tube([[cx, cy + 0.84, cz + side * 0.09], [cx + 0.03, cy + 0.98, cz + side * 0.17]], 0.018, {n: 6}), {smooth: 45, ...SKIN_CYAN})
    s.add('enamel', ball(0.048, 2), {at: [cx + 0.03, cy + 1.0, cz + side * 0.18], smooth: 50, ...HOT_PINK})
  }
  s.add('cloth', turned([[0.13, 0], [0.15, 0.08], [0.19, 0.17], [0.15, 0.25], [0, 0.27]], 12), {
    at: [cx - 0.02, cy + 0.85, cz], smooth: 50, ...CREAM,
  })
  // Arms: one holding a shiny steel spatula, one welcoming!
  s.add('skin', tube([[cx + 0.06, cy + 0.4, cz - 0.2], [cx + 0.24, cy + 0.46, cz - 0.34], [cx + 0.38, cy + 0.58, cz - 0.38]], 0.048, {n: 8}), {smooth: 45, ...SKIN_CYAN})
  s.add('brass', tube([[cx + 0.38, cy + 0.58, cz - 0.38], [cx + 0.44, cy + 0.78, cz - 0.42]], 0.015, {n: 6}), {smooth: 40, ...CHROME})
  s.add('brass', block(0.11, 0.14, 0.02, 0.005), {at: [cx + 0.46, cy + 0.84, cz - 0.43], turn: [0, 0.4, 0], ...CHROME})
  s.add('skin', tube([[cx + 0.06, cy + 0.4, cz + 0.2], [cx + 0.22, cy + 0.36, cz + 0.34]], 0.048, {n: 8}), {smooth: 45, ...SKIN_CYAN})
  // Brass bell on the pass ledge
  s.add('brass', turned([[0.065, 0], [0.06, 0.04], [0.025, 0.065], [0.015, 0.08]], 12), {at: [cx + 0.35, cy + 0.01, cz + 0.45], smooth: 45, ...BRASS})
}
